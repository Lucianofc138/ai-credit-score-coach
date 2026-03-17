import { z } from "zod";

const MIN_SCORE = 300;
const MAX_SCORE = 850;

export const scoreFactor = z.object({
  factor: z.string().describe("Plain-english name of the factor dragging the score down"),
  explanation: z
    .string()
    .describe(
      "Explanation referencing the user's specific data, e.g. 'Your Visa card is at 92% utilization'"
    ),
  estimatedPointImpact: z
    .number()
    .int()
    .min(1)
    .max(200)
    .describe("Estimated points this factor is costing, e.g. 40-60 would be represented as 50"),
});

export const diagnosisSchema = z.object({
  factors: z
    .array(scoreFactor)
    .min(3)
    .max(3)
    .describe("Top 3 factors dragging the score down, ranked by impact"),
});

export const actionItem = z.object({
  title: z.string().describe("Short, specific action title"),
  whatToDo: z
    .string()
    .describe("Specific instructions tied to the user's data, not generic advice"),
  whyItMatters: z
    .string()
    .describe("Why this matters, referencing the user's specific numbers"),
  timelineInDays: z
    .number()
    .int()
    .min(1)
    .max(365)
    .describe("Expected number of days to see impact"),
  estimatedScoreImpactMin: z
    .number()
    .int()
    .min(1)
    .max(150)
    .describe("Low end of expected score improvement"),
  estimatedScoreImpactMax: z
    .number()
    .int()
    .min(1)
    .max(150)
    .describe("High end of expected score improvement"),
  isQuickWin: z
    .boolean()
    .describe("True if impact can be seen in under 30 days"),
});

export const actionPlanSchema = z.object({
  actions: z
    .array(actionItem)
    .min(3)
    .max(5)
    .describe("3-5 concrete actions, prioritized by expected point impact"),
});

export const diagnosisAndPlanSchema = z.object({
  diagnosis: diagnosisSchema,
  actionPlan: actionPlanSchema,
});

export const monthlyProjection = z.object({
  month: z.number().int().min(0).max(12).describe("Month number, 0 = now"),
  projectedScore: z
    .number()
    .int()
    .min(MIN_SCORE)
    .max(MAX_SCORE)
    .describe("Projected credit score for this month"),
  label: z.string().describe("Short label for this month, e.g. 'Now', 'Month 3', 'Month 12'"),
});

export const projectionsSchema = z.object({
  projections: z
    .array(monthlyProjection)
    .min(5)
    .max(13)
    .describe("Monthly score projections from month 0 (now) through month 12"),
  summary: z
    .string()
    .describe("One-sentence summary of the projected improvement trajectory"),
});

export const fullAnalysisSchema = z.object({
  diagnosis: diagnosisSchema,
  actionPlan: actionPlanSchema,
  projections: projectionsSchema,
});

export type ScoreFactor = z.infer<typeof scoreFactor>;
export type Diagnosis = z.infer<typeof diagnosisSchema>;
export type ActionItem = z.infer<typeof actionItem>;
export type ActionPlan = z.infer<typeof actionPlanSchema>;
export type DiagnosisAndPlan = z.infer<typeof diagnosisAndPlanSchema>;
export type MonthlyProjection = z.infer<typeof monthlyProjection>;
export type Projections = z.infer<typeof projectionsSchema>;
export type FullAnalysis = z.infer<typeof fullAnalysisSchema>;
