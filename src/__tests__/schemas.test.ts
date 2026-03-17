import { describe, it, expect } from "vitest";
import {
  diagnosisAndPlanSchema,
  projectionsSchema,
  fullAnalysisSchema,
} from "@/lib/schemas/analysis";
import { validateAndClampAnalysis } from "@/lib/ai/validate";

describe("Analysis schema validation", () => {
  const validDiagnosisAndPlan = {
    diagnosis: {
      factors: [
        { factor: "High utilization", explanation: "Your card is at 96%", estimatedPointImpact: 50 },
        { factor: "Late payments", explanation: "Two missed payments", estimatedPointImpact: 40 },
        { factor: "Collection", explanation: "Active $1,850 collection", estimatedPointImpact: 30 },
      ],
    },
    actionPlan: {
      actions: [
        {
          title: "Pay down card",
          whatToDo: "Reduce Chase balance to $1,500",
          whyItMatters: "96% utilization is dragging your score",
          timelineInDays: 60,
          estimatedScoreImpactMin: 30,
          estimatedScoreImpactMax: 50,
          isQuickWin: false,
        },
        {
          title: "Settle collection",
          whatToDo: "Negotiate pay-for-delete on $1,850 medical debt",
          whyItMatters: "Active collection hurts score significantly",
          timelineInDays: 45,
          estimatedScoreImpactMin: 20,
          estimatedScoreImpactMax: 40,
          isQuickWin: false,
        },
        {
          title: "Set up autopay",
          whatToDo: "Enable automatic payments on all cards",
          whyItMatters: "Prevents future missed payments",
          timelineInDays: 5,
          estimatedScoreImpactMin: 10,
          estimatedScoreImpactMax: 20,
          isQuickWin: true,
        },
      ],
    },
  };

  const validProjections = {
    projections: [
      { month: 0, projectedScore: 580, label: "Now" },
      { month: 1, projectedScore: 600, label: "Month 1" },
      { month: 3, projectedScore: 620, label: "Month 3" },
      { month: 6, projectedScore: 640, label: "Month 6" },
      { month: 9, projectedScore: 660, label: "Month 9" },
      { month: 12, projectedScore: 680, label: "Month 12" },
    ],
    summary: "Projected improvement from 580 to 680 over 12 months.",
  };

  it("accepts valid diagnosis and plan", () => {
    const result = diagnosisAndPlanSchema.safeParse(validDiagnosisAndPlan);
    expect(result.success).toBe(true);
  });

  it("accepts valid projections", () => {
    const result = projectionsSchema.safeParse(validProjections);
    expect(result.success).toBe(true);
  });

  it("rejects diagnosis with fewer than 3 factors", () => {
    const bad = {
      ...validDiagnosisAndPlan,
      diagnosis: { factors: [validDiagnosisAndPlan.diagnosis.factors[0]] },
    };
    const result = diagnosisAndPlanSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects action plan with fewer than 3 actions", () => {
    const bad = {
      ...validDiagnosisAndPlan,
      actionPlan: { actions: [validDiagnosisAndPlan.actionPlan.actions[0]] },
    };
    const result = diagnosisAndPlanSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects action plan with more than 5 actions", () => {
    const bad = {
      ...validDiagnosisAndPlan,
      actionPlan: {
        actions: Array(6).fill(validDiagnosisAndPlan.actionPlan.actions[0]),
      },
    };
    const result = diagnosisAndPlanSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects projected score above 850", () => {
    const bad = {
      ...validProjections,
      projections: [
        ...validProjections.projections,
        { month: 12, projectedScore: 900, label: "Month 12" },
      ],
    };
    const result = projectionsSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects projected score below 300", () => {
    const bad = {
      ...validProjections,
      projections: [
        { month: 0, projectedScore: 250, label: "Now" },
        ...validProjections.projections.slice(1),
      ],
    };
    const result = projectionsSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  it("rejects score impact above 150", () => {
    const bad = {
      ...validDiagnosisAndPlan,
      actionPlan: {
        actions: validDiagnosisAndPlan.actionPlan.actions.map((a, i) =>
          i === 0 ? { ...a, estimatedScoreImpactMax: 200 } : a,
        ),
      },
    };
    const result = diagnosisAndPlanSchema.safeParse(bad);
    expect(result.success).toBe(false);
  });

  describe("validateAndClampAnalysis", () => {
    const fullAnalysis = {
      ...validDiagnosisAndPlan,
      projections: validProjections,
    };

    it("clamps month 0 to current score", () => {
      const input = {
        ...fullAnalysis,
        projections: {
          ...validProjections,
          projections: validProjections.projections.map((p) =>
            p.month === 0 ? { ...p, projectedScore: 600 } : p,
          ),
        },
      };
      const result = validateAndClampAnalysis(input, 580);
      expect(result.projections.projections[0].projectedScore).toBe(580);
    });

    it("ensures monotonically non-decreasing projections", () => {
      const input = {
        ...fullAnalysis,
        projections: {
          ...validProjections,
          projections: [
            { month: 0, projectedScore: 580, label: "Now" },
            { month: 1, projectedScore: 600, label: "Month 1" },
            { month: 3, projectedScore: 590, label: "Month 3" }, // dip
            { month: 6, projectedScore: 640, label: "Month 6" },
            { month: 9, projectedScore: 660, label: "Month 9" },
            { month: 12, projectedScore: 680, label: "Month 12" },
          ],
        },
      };
      const result = validateAndClampAnalysis(input, 580);
      expect(result.projections.projections[2].projectedScore).toBe(600); // clamped to previous
    });

    it("caps action impacts at 100", () => {
      const input = {
        ...fullAnalysis,
        actionPlan: {
          actions: fullAnalysis.actionPlan.actions.map((a, i) =>
            i === 0 ? { ...a, estimatedScoreImpactMax: 120 } : a,
          ),
        },
      };
      const result = validateAndClampAnalysis(input, 580);
      expect(result.actionPlan.actions[0].estimatedScoreImpactMax).toBe(100);
    });

    it("ensures at least one quick win exists", () => {
      const input = {
        ...fullAnalysis,
        actionPlan: {
          actions: fullAnalysis.actionPlan.actions.map((a) => ({
            ...a,
            isQuickWin: false,
          })),
        },
      };
      const result = validateAndClampAnalysis(input, 580);
      const hasQuickWin = result.actionPlan.actions.some((a) => a.isQuickWin);
      expect(hasQuickWin).toBe(true);
    });
  });
});
