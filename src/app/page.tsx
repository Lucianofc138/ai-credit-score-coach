"use client";

import { useRouter } from "next/navigation";
import { mockPersonas, type PersonaKey } from "@/lib/mocks/personas";
import { useSnapshot } from "@/lib/context/snapshotContext";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function getScoreTier(score: number) {
  if (score >= 800) return { label: "Excellent", color: "text-emerald-400" };
  if (score >= 740) return { label: "Very Good", color: "text-emerald-400" };
  if (score >= 670) return { label: "Good", color: "text-blue-400" };
  if (score >= 580) return { label: "Fair", color: "text-amber-400" };
  return { label: "Building", color: "text-orange-400" };
}

const personaMeta: Record<
  PersonaKey,
  { accent: string; border: string; bg: string; icon: string }
> = {
  maria: {
    accent: "text-amber-400",
    border: "border-amber-800",
    bg: "bg-amber-950/30",
    icon: "🎯",
  },
  james: {
    accent: "text-blue-400",
    border: "border-blue-800",
    bg: "bg-blue-950/30",
    icon: "🏠",
  },
  priya: {
    accent: "text-violet-400",
    border: "border-violet-800",
    bg: "bg-violet-950/30",
    icon: "📈",
  },
};

const personaTaglines: Record<PersonaKey, string> = {
  maria: "Two maxed-out cards, one collection, steady income",
  james: "Good history, high utilization on one card, wants to buy a house",
  priya: "Bankruptcy recovery, student loans in deferment, rebuilding",
};

export default function HomePage() {
  const router = useRouter();
  const { setSnapshot } = useSnapshot();

  function handlePersonaClick(key: PersonaKey) {
    setSnapshot(mockPersonas[key]);
    router.push("/intake");
  }

  function handleStartBlank() {
    router.push("/intake");
  }

  return (
    <main className="min-h-screen bg-surface">
      <div className="mx-auto max-w-3xl px-4 pt-20 pb-20">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-600/10 px-4 py-1.5 text-sm font-medium text-brand-400 mb-6">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            AI-Powered Credit Coaching
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            Your path to a{" "}
            <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
              better credit score
            </span>
          </h1>
          <p className="mt-5 text-lg text-text-secondary max-w-xl mx-auto leading-relaxed">
            Enter your financial snapshot and get a personalized, AI-generated
            action plan with projected score improvements.
          </p>
        </div>

        {/* Persona cards */}
        <div className="mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4 text-center">
            Quick start with a sample profile
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {(Object.keys(mockPersonas) as PersonaKey[]).sort(
              (a, b) => mockPersonas[a].creditScore - mockPersonas[b].creditScore
            ).map((key) => {
              const persona = mockPersonas[key];
              const meta = personaMeta[key];
              const tier = getScoreTier(persona.creditScore);

              return (
                <button
                  key={key}
                  onClick={() => handlePersonaClick(key)}
                  className={`group relative text-left rounded-2xl border-2 ${meta.border} ${meta.bg} p-5 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 cursor-pointer`}
                >
                  <span className="text-2xl mb-3 block">{meta.icon}</span>

                  <h3 className="text-base font-semibold text-text-primary mb-1">
                    {persona.name}
                  </h3>

                  <div className="flex items-baseline gap-2 mb-3">
                    <span className={`text-3xl font-bold tabular-nums ${meta.accent}`}>
                      {persona.creditScore}
                    </span>
                    <span className={`text-xs font-medium ${tier.color}`}>
                      {tier.label}
                    </span>
                  </div>

                  <p className="text-sm text-text-secondary leading-snug mb-3">
                    {personaTaglines[key]}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-surface-border">
                    <span className="text-xs text-text-muted">
                      {usdFormatter.format(persona.monthlyNetIncome)}/mo
                    </span>
                    <span className="text-xs font-medium text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Load profile →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 justify-center mb-8">
          <div className="h-px bg-surface-border flex-1" />
          <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
            or
          </span>
          <div className="h-px bg-surface-border flex-1" />
        </div>

        {/* Start from scratch */}
        <div className="text-center">
          <button
            onClick={handleStartBlank}
            className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors group cursor-pointer"
          >
            Start with a blank profile
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>

        {/* Disclaimer */}
        <div className="mt-16 text-center">
          <p className="text-xs text-text-muted flex items-center justify-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            Educational tool only — not professional financial advice.
            Your data stays in your browser.
          </p>
        </div>
      </div>
    </main>
  );
}
