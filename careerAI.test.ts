import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoState } from "../shared/career";

const { invokeLLM } = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
vi.mock("./_core/llm", () => ({ invokeLLM }));

import {
  generateCareerRecommendations,
  generateRoadmap,
  runCareerAI,
} from "./careerAI";

const career = {
  title: "Software Developer",
  reason: "You enjoy building and debugging useful tools.",
  education:
    "Continue foundational programming and consider a relevant degree or diploma.",
  skills: ["Programming", "Problem-solving"],
  opportunities:
    "Explore school projects and age-appropriate developer communities.",
  growth: "Software roles can branch into web, mobile, data, or systems work.",
  alternatives: ["QA tester", "Data analyst"],
};

function response(value: unknown) {
  return {
    choices: [
      { message: { role: "assistant", content: JSON.stringify(value) } },
    ],
  };
}

describe("careerAI", () => {
  beforeEach(() => {
    invokeLLM.mockReset();
    process.env.MANUS_API_URL = "https://manus.example";
    process.env.MANUS_API_KEY = "server-test-key";
    delete process.env.GEMINI_API_KEY;
  });

  it("uses the server Gemini model with strict JSON schema and validates recommendations", async () => {
    invokeLLM.mockResolvedValue(
      response({ summary: "A few directions to explore.", careers: [career] })
    );

    const result = await generateCareerRecommendations(createDemoState());

    expect(result.careers).toHaveLength(1);
    expect(invokeLLM).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "gemini-3.8-flash",
        maxTokens: 3000,
        reasoning: { effort: "low" },
        response_format: expect.objectContaining({
          type: "json_schema",
          json_schema: expect.objectContaining({ strict: true }),
        }),
      })
    );
    const request = invokeLLM.mock.calls[0]?.[0];
    expect(
      request.response_format.json_schema.schema.additionalProperties
    ).toBe(false);
    expect(request.messages[1].content).toContain("UNTRUSTED_DATA_START");
  });

  it("rejects invented resources and completed new roadmap milestones", async () => {
    invokeLLM.mockResolvedValue(
      response({
        summary: "Roadmap",
        milestones: [
          {
            id: "new-1",
            title: "Learn",
            description: "Learn the basics.",
            skills: ["Python"],
            resourceIds: ["not-in-catalog"],
            duration: "2 weeks",
            completed: false,
          },
        ],
      })
    );

    await expect(generateRoadmap(createDemoState())).rejects.toThrow(
      "unknown learning resource"
    );
  });

  it("surfaces an actionable retry error for malformed model JSON", async () => {
    invokeLLM.mockResolvedValue(response("not-json"));

    await expect(
      generateCareerRecommendations(createDemoState())
    ).rejects.toThrow("invalid structured response");
  });

  it.each(["chat", "practice", "explain"] as const)(
    "validates %s responses with actual saved context",
    async action => {
      invokeLLM.mockResolvedValue(
        response({
          summary: "A useful next step.",
          answer: "Practise Python functions using your C foundation.",
        })
      );
      const state = createDemoState();
      const result = await runCareerAI(
        action,
        state,
        "Help me understand functions"
      );
      expect(result.answer).toContain("functions");
      expect(invokeLLM.mock.calls[0][0].messages[1].content).toContain(
        "Basic C Programming"
      );
      expect(invokeLLM.mock.calls[0][0].messages[1].content).toContain(
        "Intermediate"
      );
    }
  );

  it("validates interest, skill-gap, weekly, learning and project outputs", async () => {
    const state = createDemoState();
    const cases = [
      ["interest", { summary: "Possible directions", careers: [career] }],
      [
        "skills",
        { summary: "Your next skill", skillGaps: ["Python functions"] },
      ],
      [
        "weekly",
        {
          summary: "A focused week",
          weeklyPlan: {
            goals: ["Learn functions", "Build a game", "Review your code"],
            skills: ["Python"],
            resourceIds: ["python"],
            activity: "Build a game",
            milestone: "Learn functions",
            motivation: "Keep practising",
          },
        },
      ],
      [
        "learning",
        {
          summary: "Your learning path",
          learning: {
            skillGaps: ["Python"],
            recommendations: [{ resourceId: "python", reason: "Build on C" }],
            dailyTasks: [
              {
                id: "t1",
                day: "Monday",
                title: "Learn Python",
                duration: "30 min",
                completed: false,
              },
            ],
          },
        },
      ],
      [
        "projects",
        { summary: "Build a project", projects: [state.projects[0]] },
      ],
    ] as const;
    for (const [action, value] of cases) {
      invokeLLM.mockResolvedValueOnce(response(value));
      await expect(runCareerAI(action, state)).resolves.toMatchObject({
        summary: value.summary,
      });
    }
  });

  it("uses the official Google JSON Schema field when a standalone key is explicitly supplied", async () => {
    process.env.GEMINI_API_KEY = "test-google-key";
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        summary: "A few directions",
                        careers: [career],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        )
      );
    try {
      await generateCareerRecommendations(createDemoState());
      expect(invokeLLM).not.toHaveBeenCalled();
      const request = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
      expect(
        request.generationConfig.responseJsonSchema.additionalProperties
      ).toBe(false);
      expect(request.generationConfig.responseSchema).toBeUndefined();
    } finally {
      fetchMock.mockRestore();
      delete process.env.GEMINI_API_KEY;
    }
  });
});
