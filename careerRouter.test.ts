import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoState, type AIResult } from "../shared/career";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  getCareerState: vi.fn(),
  upsertCareerState: vi.fn(),
  runCareerAI: vi.fn(),
}));

vi.mock("./db", () => ({
  getCareerState: mocks.getCareerState,
  upsertCareerState: mocks.upsertCareerState,
}));
vi.mock("./careerAI", () => ({
  CareerAIError: class CareerAIError extends Error {},
  runCareerAI: mocks.runCareerAI,
}));

import { appRouter } from "./routers";

function context(user: TrpcContext["user"]): TrpcContext {
  return {
    user,
    req: {
      headers: {},
      ip: "203.0.113.10",
      socket: { remoteAddress: "203.0.113.10" },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const user = {
  id: 42,
  openId: "owner-42",
  name: "Owner",
  email: "owner@example.com",
  loginMethod: "manus",
  role: "user" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

const aiResult: AIResult = { summary: "Draft ready." };

describe("career router", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not allow an anonymous caller to load or save state", async () => {
    const caller = appRouter.createCaller(context(null));

    await expect(caller.career.load()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(caller.career.save(createDemoState())).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    expect(mocks.getCareerState).not.toHaveBeenCalled();
    expect(mocks.upsertCareerState).not.toHaveBeenCalled();
  });

  it("loads and saves only through the authenticated user's numeric owner ID", async () => {
    const state = createDemoState();
    mocks.getCareerState.mockResolvedValueOnce(state);
    mocks.upsertCareerState.mockResolvedValueOnce(undefined);
    const caller = appRouter.createCaller(context(user));

    await expect(caller.career.load()).resolves.toEqual(state);
    await expect(caller.career.save(state)).resolves.toEqual({ success: true });

    expect(mocks.getCareerState).toHaveBeenCalledWith(42);
    expect(mocks.upsertCareerState).toHaveBeenCalledWith(42, state);
  });

  it("uses supplied state for anonymous demo AI without persisting it", async () => {
    const state = createDemoState();
    mocks.runCareerAI.mockResolvedValueOnce(aiResult);
    const caller = appRouter.createCaller(context(null));

    await expect(
      caller.career.ai({
        action: "chat",
        state,
        prompt: "What should I try next?",
      })
    ).resolves.toEqual(aiResult);
    expect(mocks.runCareerAI).toHaveBeenCalledWith(
      "chat",
      state,
      "What should I try next?"
    );
    expect(mocks.upsertCareerState).not.toHaveBeenCalled();
  });

  it("prefers the stored owner state over a supplied client snapshot for authenticated AI", async () => {
    const supplied = createDemoState();
    const stored = { ...supplied, career: "Stored owner goal" };
    mocks.getCareerState.mockResolvedValueOnce(stored);
    mocks.runCareerAI.mockResolvedValueOnce(aiResult);
    const caller = appRouter.createCaller(context(user));

    await caller.career.ai({
      action: "chat",
      state: supplied,
      prompt: "Use my saved goal",
    });

    expect(mocks.getCareerState).toHaveBeenCalledWith(42);
    expect(mocks.runCareerAI).toHaveBeenCalledWith(
      "chat",
      stored,
      "Use my saved goal"
    );
  });

  it("keeps explicit demo AI separate from an authenticated private account", async () => {
    const demo = createDemoState();
    mocks.runCareerAI.mockResolvedValueOnce(aiResult);
    const caller = appRouter.createCaller(context(user));

    await caller.career.ai({
      action: "chat",
      state: demo,
      demo: true,
      prompt: "Help Ananya",
    });

    expect(mocks.getCareerState).not.toHaveBeenCalled();
    expect(mocks.upsertCareerState).not.toHaveBeenCalled();
    expect(mocks.runCareerAI).toHaveBeenCalledWith("chat", demo, "Help Ananya");
  });

  it("does not let spoofed forwarding headers bypass the anonymous IP limit", async () => {
    mocks.runCareerAI.mockResolvedValue(aiResult);
    const state = createDemoState();
    const ctx = context(null);
    Object.assign(ctx.req, { ip: "198.51.100.99" });
    const caller = appRouter.createCaller(ctx);
    for (let index = 0; index < 20; index++) {
      ctx.req.headers["x-forwarded-for"] = `203.0.113.${index}`;
      await caller.career.ai({ action: "chat", state, demo: true });
    }
    ctx.req.headers["x-forwarded-for"] = "192.0.2.123";
    await expect(
      caller.career.ai({ action: "chat", state, demo: true })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
  });
});
