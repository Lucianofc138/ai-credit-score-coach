import type { FullAnalysis } from "@/lib/schemas/analysis";

const MIN_SCORE = 300;
const MAX_SCORE = 850;

/**
 * Post-LLM validation and clamping.
 * The Zod schemas handle structural validation; this handles
 * semantic sanity checks and corrections.
 */
export function validateAndClampAnalysis(
  analysis: FullAnalysis,
  currentScore: number,
): FullAnalysis {
  // Clamp all projected scores to valid range
  const clampedProjections = analysis.projections.projections.map((p) => ({
    ...p,
    projectedScore: Math.max(MIN_SCORE, Math.min(MAX_SCORE, p.projectedScore)),
  }));

  // Ensure month 0 equals current score
  if (clampedProjections.length > 0 && clampedProjections[0].month === 0) {
    clampedProjections[0].projectedScore = currentScore;
  }

  // Ensure projections are monotonically non-decreasing (score shouldn't drop)
  for (let i = 1; i < clampedProjections.length; i++) {
    if (clampedProjections[i].projectedScore < clampedProjections[i - 1].projectedScore) {
      clampedProjections[i].projectedScore = clampedProjections[i - 1].projectedScore;
    }
  }

  // Clamp action impacts
  const clampedActions = analysis.actionPlan.actions.map((action) => ({
    ...action,
    estimatedScoreImpactMin: Math.min(action.estimatedScoreImpactMin, 100),
    estimatedScoreImpactMax: Math.min(action.estimatedScoreImpactMax, 100),
  }));

  // Ensure at least one quick win
  const hasQuickWin = clampedActions.some((a) => a.isQuickWin);
  if (!hasQuickWin && clampedActions.length > 0) {
    // Mark the action with the shortest timeline as a quick win
    const shortest = clampedActions.reduce((min, a) =>
      a.timelineInDays < min.timelineInDays ? a : min,
    );
    shortest.isQuickWin = true;
    if (shortest.timelineInDays > 30) {
      shortest.timelineInDays = 30;
    }
  }

  return {
    diagnosis: analysis.diagnosis,
    actionPlan: { actions: clampedActions },
    projections: {
      projections: clampedProjections,
      summary: analysis.projections.summary,
    },
  };
}
