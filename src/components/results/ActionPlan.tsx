"use client";

import type { ActionPlan as ActionPlanType } from "@/lib/schemas/analysis";

type Props = {
  actionPlan: ActionPlanType;
  onAskAI?: (question: string) => void;
};

export function ActionPlan({ actionPlan, onAskAI }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-text-primary">
        Action Plan
      </h2>
      <p className="text-sm text-text-muted">
        Prioritized steps to improve your score
      </p>

      <div className="space-y-3">
        {actionPlan.actions.map((action, i) => (
          <div
            key={i}
            className="rounded-xl border border-surface-border bg-surface-raised p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-brand-600/20 text-xs font-bold text-brand-400">
                  {i + 1}
                </span>
                <h3 className="text-sm font-semibold text-text-primary">
                  {action.title}
                </h3>
                {action.isQuickWin && (
                  <span className="text-xs font-medium text-amber-400 bg-amber-950/30 rounded-full px-2 py-0.5">
                    Quick win
                  </span>
                )}
              </div>
            </div>

            <p className="text-sm text-text-secondary leading-relaxed ml-8">
              {action.whatToDo}
            </p>

            <p className="text-xs text-text-muted ml-8 italic">
              {action.whyItMatters}
            </p>

            <div className="flex items-center gap-4 ml-8">
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
                <span className="text-emerald-400 font-medium">
                  +{action.estimatedScoreImpactMin}–{action.estimatedScoreImpactMax} pts
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-text-muted">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                {action.timelineInDays < 30
                  ? `${action.timelineInDays} days`
                  : `~${Math.round(action.timelineInDays / 30)} months`}
              </div>
              {onAskAI && (
                <button
                  type="button"
                  onClick={() => onAskAI(`Tell me more about action #${i + 1}: "${action.title}". How exactly should I do this and what should I watch out for?`)}
                  className="ml-auto text-xs text-brand-400 hover:underline transition-colors cursor-pointer"
                >
                  Explain with AI &rarr;
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
