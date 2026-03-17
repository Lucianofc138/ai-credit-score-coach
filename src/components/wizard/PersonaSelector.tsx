"use client";

import {
  mockPersonas,
  type PersonaKey,
} from "@/lib/mocks/personas";
import type { FinancialSnapshotInput } from "@/lib/schemas/snapshot";

const personaOrder: PersonaKey[] = ["priya", "maria", "james"];

type Props = {
  onSelect: (persona: FinancialSnapshotInput) => void;
};

export function PersonaSelector({ onSelect }: Props) {
  return (
    <div className="mb-8 p-4 rounded-xl bg-surface-raised border border-surface-border">
      <p className="text-sm text-text-muted mb-3">
        Quick start — load a sample profile (you can edit all fields after)
      </p>
      <div className="flex flex-wrap gap-2">
        {personaOrder.map((key) => {
          const persona = mockPersonas[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(persona)}
              className="inline-flex items-center gap-2 rounded-lg border border-surface-border hover:border-text-muted bg-surface px-3 py-2 text-sm transition-colors cursor-pointer"
            >
              <span className="font-medium tabular-nums text-text-secondary">
                {persona.creditScore}
              </span>
              <span className="text-text-muted">
                {persona.name.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
