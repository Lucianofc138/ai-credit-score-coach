"use client";

import type { Diagnosis } from "@/lib/schemas/analysis";

type Props = {
  diagnosis: Diagnosis;
  onAskAI?: (question: string) => void;
};

export function ScoreDiagnosis({ diagnosis, onAskAI }: Props) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-text-primary">
        Score Diagnosis
      </h2>
      <p className="text-sm text-text-muted">
        Top factors affecting your score, ranked by impact
      </p>

      <div className="space-y-3">
        {diagnosis.factors.map((factor, i) => (
          <div
            key={i}
            className="rounded-xl border border-surface-border bg-surface-raised p-4"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-surface-border text-xs font-bold text-text-secondary">
                  {i + 1}
                </span>
                <h3 className="text-sm font-semibold text-text-primary">
                  {factor.factor}
                </h3>
              </div>
              <span className="shrink-0 text-xs font-medium text-red-400 bg-red-950/30 rounded-full px-2.5 py-1">
                ~{factor.estimatedPointImpact} pts
              </span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed ml-8">
              {factor.explanation}
            </p>
            {onAskAI && (
              <button
                type="button"
                onClick={() => onAskAI(`Explain more about factor #${i + 1}: "${factor.factor}". Why does this affect my score and what can I do about it?`)}
                className="ml-8 mt-2 text-xs text-brand-400 hover:underline transition-colors cursor-pointer"
              >
                Explain with AI &rarr;
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
