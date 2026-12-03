import { z } from "zod";
import { aiActionSchema, stateSchema } from "@shared/career";
import { TRPCError } from "@trpc/server";
import { getCareerState, upsertCareerState } from "./db";
import { CareerAIError, runCareerAI } from "./careerAI";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import type { TrpcContext } from "./_core/context";

const AI_WINDOW_MS = 10 * 60 * 1000;
const AI_MAX_REQUESTS = 20;
const AI_MAX_IDENTITIES = 10_000;
const rateBuckets = new Map<string, { startedAt: number; count: number }>();
const activeRequests = new Set<string>();

function requestIp(ctx: TrpcContext): string {
  // Express does not trust forwarding headers by default. Configure only known
  // proxies at the server boundary; never trust a raw client-supplied header.
  return ctx.req.ip || ctx.req.socket?.remoteAddress || "unknown";
}

function identityKeys(ctx: TrpcContext): string[] {
  const ip = requestIp(ctx);
  return ctx.user ? [`user:${ctx.user.id}`] : [`ip:${ip}`];
}

function beginAiRequest(ctx: TrpcContext): () => void {
  const keys = identityKeys(ctx);
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    if (now - bucket.startedAt >= AI_WINDOW_MS && !activeRequests.has(key))
      rateBuckets.delete(key);
  }
  if (
    keys.some(key => !rateBuckets.has(key)) &&
    rateBuckets.size >= AI_MAX_IDENTITIES
  ) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "The AI service is busy. Please retry in a few minutes.",
    });
  }

  if (keys.some(key => activeRequests.has(key))) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message:
        "An AI request is already in progress. Please wait for it to finish.",
    });
  }

  const buckets = keys.map(key => rateBuckets.get(key));
  if (buckets.some(bucket => bucket && bucket.count >= AI_MAX_REQUESTS)) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "AI request limit reached. Please retry in a few minutes.",
    });
  }

  for (const key of keys) {
    const bucket = rateBuckets.get(key);
    if (bucket) bucket.count += 1;
    else rateBuckets.set(key, { startedAt: now, count: 1 });
    activeRequests.add(key);
  }

  return () => {
    for (const key of keys) activeRequests.delete(key);
  };
}

async function loadOwnedOrPendingState(
  ctx: TrpcContext,
  suppliedState: z.infer<typeof stateSchema>
) {
  if (!ctx.user) return suppliedState;
  try {
    const stored = await getCareerState(ctx.user.id);
    // Stored state is authoritative. The supplied state is only a pending-save
    // snapshot for a newly signed-in user with no row yet.
    return stored || suppliedState;
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message:
        "Your saved career state is temporarily unavailable. Please retry.",
    });
  }
}

export const careerRouter = router({
  load: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await getCareerState(ctx.user.id);
    } catch {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "Your saved career state is temporarily unavailable. Please retry.",
      });
    }
  }),

  save: protectedProcedure
    .input(stateSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        await upsertCareerState(ctx.user.id, input);
        return { success: true } as const;
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Your career state could not be saved. Please retry.",
        });
      }
    }),

  ai: publicProcedure
    .input(
      z.object({
        action: aiActionSchema,
        state: stateSchema,
        prompt: z.string().max(4000).optional(),
        demo: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const release = beginAiRequest(ctx);
      try {
        const state = input.demo
          ? input.state
          : await loadOwnedOrPendingState(ctx, input.state);
        return await runCareerAI(input.action, state, input.prompt);
      } catch (error) {
        if (error instanceof TRPCError || error instanceof CareerAIError)
          throw error;
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "The AI request could not be completed. Please retry shortly.",
        });
      } finally {
        release();
      }
    }),
});
