import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/analyze/route";
import { fullAnalysisSchema } from "@/lib/schemas/analysis";
import { maria } from "@/lib/mocks/personas";

// Mock the AI SDK generateObject
vi.mock("ai", () => ({
  generateObject: vi.fn(),
}));

// Mock the provider
vi.mock("@/lib/ai/provider", () => ({
  analysisModel: "mock-model",
}));

import { generateObject } from "ai";

const mockedGenerateObject = vi.mocked(generateObject);

const mockDiagnosisAndPlan = {
  diagnosis: {
    factors: [
      { factor: "High utilization", explanation: "Chase at 96%", estimatedPointImpact: 50 },
      { factor: "Late payments", explanation: "Two 30-day lates", estimatedPointImpact: 40 },
      { factor: "Collection", explanation: "$1,850 medical collection", estimatedPointImpact: 30 },
    ],
  },
  actionPlan: {
    actions: [
      {
        title: "Pay down Chase",
        whatToDo: "Reduce balance to $1,500",
        whyItMatters: "96% utilization hurts score",
        timelineInDays: 60,
        estimatedScoreImpactMin: 30,
        estimatedScoreImpactMax: 50,
        isQuickWin: false,
      },
      {
        title: "Settle collection",
        whatToDo: "Negotiate pay-for-delete",
        whyItMatters: "Active collection drags score",
        timelineInDays: 90,
        estimatedScoreImpactMin: 20,
        estimatedScoreImpactMax: 40,
        isQuickWin: false,
      },
      {
        title: "Set up autopay",
        whatToDo: "Enable auto-pay on all cards",
        whyItMatters: "Prevents future late payments",
        timelineInDays: 5,
        estimatedScoreImpactMin: 10,
        estimatedScoreImpactMax: 20,
        isQuickWin: true,
      },
    ],
  },
};

const mockProjections = {
  projections: [
    { month: 0, projectedScore: 580, label: "Now" },
    { month: 1, projectedScore: 595, label: "Month 1" },
    { month: 3, projectedScore: 620, label: "Month 3" },
    { month: 6, projectedScore: 640, label: "Month 6" },
    { month: 9, projectedScore: 660, label: "Month 9" },
    { month: 12, projectedScore: 680, label: "Month 12" },
  ],
  summary: "Projected 580 to 680 over 12 months.",
};

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    mockedGenerateObject.mockReset();
  });

  it("returns valid analysis for a valid snapshot", async () => {
    mockedGenerateObject
      .mockResolvedValueOnce({ object: mockDiagnosisAndPlan } as never)
      .mockResolvedValueOnce({ object: mockProjections } as never);

    const response = await POST(makeRequest(maria));
    expect(response.status).toBe(200);

    const data = await response.json();

    // Validate against full schema
    const result = fullAnalysisSchema.safeParse(data);
    expect(result.success).toBe(true);

    // Check structure
    expect(data.diagnosis.factors).toHaveLength(3);
    expect(data.actionPlan.actions.length).toBeGreaterThanOrEqual(3);
    expect(data.projections.projections.length).toBeGreaterThanOrEqual(5);
  });

  it("makes exactly 2 LLM calls", async () => {
    mockedGenerateObject
      .mockResolvedValueOnce({ object: mockDiagnosisAndPlan } as never)
      .mockResolvedValueOnce({ object: mockProjections } as never);

    await POST(makeRequest(maria));
    expect(mockedGenerateObject).toHaveBeenCalledTimes(2);
  });

  it("returns 400 for invalid snapshot", async () => {
    const response = await POST(makeRequest({ name: "", creditScore: 900 }));
    expect(response.status).toBe(400);

    const data = await response.json();
    expect(data.error).toBeDefined();
  });

  it("returns 500 when LLM fails", async () => {
    mockedGenerateObject.mockRejectedValueOnce(new Error("LLM unavailable"));

    const response = await POST(makeRequest(maria));
    expect(response.status).toBe(500);

    const data = await response.json();
    expect(data.error).toContain("couldn't generate");
  });

  it("clamps month 0 to current score", async () => {
    const badProjections = {
      ...mockProjections,
      projections: mockProjections.projections.map((p) =>
        p.month === 0 ? { ...p, projectedScore: 600 } : p,
      ),
    };

    mockedGenerateObject
      .mockResolvedValueOnce({ object: mockDiagnosisAndPlan } as never)
      .mockResolvedValueOnce({ object: badProjections } as never);

    const response = await POST(makeRequest(maria));
    const data = await response.json();

    expect(data.projections.projections[0].projectedScore).toBe(580);
  });

  it("ensures at least one quick win in response", async () => {
    const noQuickWins = {
      ...mockDiagnosisAndPlan,
      actionPlan: {
        actions: mockDiagnosisAndPlan.actionPlan.actions.map((a) => ({
          ...a,
          isQuickWin: false,
        })),
      },
    };

    mockedGenerateObject
      .mockResolvedValueOnce({ object: noQuickWins } as never)
      .mockResolvedValueOnce({ object: mockProjections } as never);

    const response = await POST(makeRequest(maria));
    const data = await response.json();

    const hasQuickWin = data.actionPlan.actions.some(
      (a: { isQuickWin: boolean }) => a.isQuickWin,
    );
    expect(hasQuickWin).toBe(true);
  });
});
