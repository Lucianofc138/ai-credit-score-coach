"use client";

import { useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import {
  financialSnapshotSchema,
  type FinancialSnapshotInput,
} from "@/lib/schemas/snapshot";
import { useSnapshot } from "@/lib/context/snapshotContext";
import { PersonaSelector } from "./PersonaSelector";
import { ScoreIncomeGoalStep } from "./steps/ScoreIncomeGoalStep";
import { CreditCardsStep } from "./steps/CreditCardsStep";
import { LoansStep } from "./steps/LoansStep";
import { NegativeMarksStep } from "./steps/NegativeMarksStep";

const STEPS = [
  { label: "Score & Income", fields: ["name", "creditScore", "scoreSource", "monthlyNetIncome", "goal"] },
  { label: "Credit Cards", fields: ["creditCards"] },
  { label: "Loans", fields: ["loans"] },
  { label: "Negative Marks", fields: ["negativeMarks"] },
] as const;

const DEFAULT_VALUES: FinancialSnapshotInput = {
  name: "",
  creditScore: 650,
  scoreSource: "unknown",
  creditCards: [
    {
      name: "",
      balance: 0,
      creditLimit: 1000,
      minimumPayment: 25,
      interestRate: 0.1999,
      paymentHistory: "always_on_time",
      accountAgeMonths: 12,
    },
  ],
  loans: [],
  negativeMarks: [],
  monthlyNetIncome: 3000,
  goal: "General improvement",
};

export type WizardFormReturn = UseFormReturn<FinancialSnapshotInput>;

export function WizardShell() {
  const [step, setStep] = useState(0);
  const router = useRouter();
  const { snapshot, setSnapshot } = useSnapshot();

  const form = useForm<FinancialSnapshotInput>({
    resolver: zodResolver(financialSnapshotSchema),
    defaultValues: snapshot ?? DEFAULT_VALUES,
    mode: "onBlur",
  });

  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  async function handleNext() {
    const currentStep = STEPS[step];
    const fieldsToValidate = currentStep.fields as unknown as (keyof FinancialSnapshotInput)[];
    const valid = await form.trigger(fieldsToValidate);
    if (valid) setStep((s) => s + 1);
  }

  function handleBack() {
    setStep((s) => s - 1);
  }

  function onSubmit(data: FinancialSnapshotInput) {
    setSnapshot(data);
    router.push("/dashboard");
  }

  const handleAnalyze = form.handleSubmit(onSubmit);

  function handleLoadPersona(persona: FinancialSnapshotInput) {
    form.reset(persona);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-12">
      {/* Step indicator */}
      <div className="mb-8">
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s.label} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-center">
                <div
                  className={`h-1 w-full rounded-full transition-colors ${
                    i <= step ? "bg-brand-500" : "bg-surface-border"
                  }`}
                />
              </div>
              <span
                className={`text-xs transition-colors ${
                  i === step
                    ? "text-brand-400 font-semibold"
                    : i < step
                      ? "text-text-secondary"
                      : "text-text-muted"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {step === 0 && <PersonaSelector onSelect={handleLoadPersona} />}

      <form onSubmit={(event) => event.preventDefault()}>
        <div className="min-h-[420px]">
          {step === 0 && <ScoreIncomeGoalStep form={form} />}
          {step === 1 && <CreditCardsStep form={form} />}
          {step === 2 && <LoansStep form={form} />}
          {step === 3 && <NegativeMarksStep form={form} />}
        </div>

        {/* Sticky bottom nav */}
        <div className="sticky bottom-0 mt-10 -mx-4 px-4 pb-6 pt-4 bg-gradient-to-t from-surface from-70% to-transparent">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              disabled={isFirst}
              className="text-sm text-text-muted hover:text-text-primary transition-colors disabled:opacity-0 disabled:cursor-default cursor-pointer"
            >
              &larr; Back
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleAnalyze}
                className="rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium px-6 py-2.5 transition-colors cursor-pointer"
              >
                Analyze My Score &rarr;
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors cursor-pointer"
              >
                Next &rarr;
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
