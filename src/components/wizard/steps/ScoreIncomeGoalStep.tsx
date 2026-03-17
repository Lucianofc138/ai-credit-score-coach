"use client";

import { Controller } from "react-hook-form";
import type { WizardFormReturn } from "../WizardShell";

const SCORE_SOURCES = [
  { key: "transunion", label: "TransUnion" },
  { key: "equifax", label: "Equifax" },
  { key: "experian", label: "Experian" },
  { key: "unknown", label: "Unknown" },
];

const GOALS = [
  "Buy a house in 12 months",
  "Qualify for a better credit card",
  "Get out of the 500s",
  "General improvement",
];

function getScoreTier(score: number) {
  if (score >= 800) return { label: "Excellent", color: "text-emerald-400" };
  if (score >= 740) return { label: "Very Good", color: "text-emerald-400" };
  if (score >= 670) return { label: "Good", color: "text-blue-400" };
  if (score >= 580) return { label: "Fair", color: "text-amber-400" };
  return { label: "Building", color: "text-orange-400" };
}

type Props = { form: WizardFormReturn };

export function ScoreIncomeGoalStep({ form }: Props) {
  const {
    register,
    control,
    formState: { errors },
    watch,
  } = form;

  const score = watch("creditScore");
  const tier = getScoreTier(score);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-text-primary">
        Your Basic Info
      </h2>

      {/* Name */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Full Name
        </label>
        <input
          {...register("name")}
          placeholder="e.g. Maria Torres"
          className={`w-full rounded-lg border bg-surface-raised px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ${errors.name ? "border-red-500" : "border-surface-border"}`}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
        )}
      </div>

      {/* Credit Score */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Credit Score
        </label>
        <Controller
          control={control}
          name="creditScore"
          render={({ field }) => (
            <div>
              <input
                type="range"
                min={300}
                max={850}
                step={1}
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer bg-surface-border accent-brand-500"
              />
              <div className="flex justify-between mt-1 text-xs text-text-muted">
                <span>300</span>
                <span>580</span>
                <span>670</span>
                <span>740</span>
                <span>850</span>
              </div>
            </div>
          )}
        />
        <p className="text-sm text-text-secondary mt-2">
          Current score:{" "}
          <span className={`text-lg font-bold tabular-nums ${tier.color}`}>
            {score}
          </span>{" "}
          <span className={`text-xs font-medium ${tier.color}`}>
            {tier.label}
          </span>
        </p>
      </div>

      {/* Score Source */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Score Source
        </label>
        <Controller
          control={control}
          name="scoreSource"
          render={({ field }) => (
            <select
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              className="w-full rounded-lg border border-surface-border bg-surface-raised px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            >
              {SCORE_SOURCES.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
        />
      </div>

      {/* Monthly Income */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Monthly Net Income
        </label>
        <Controller
          control={control}
          name="monthlyNetIncome"
          render={({ field }) => (
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-text-muted">
                $
              </span>
              <input
                type="number"
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className="w-full rounded-lg border border-surface-border bg-surface-raised pl-7 pr-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
              />
            </div>
          )}
        />
        {errors.monthlyNetIncome && (
          <p className="mt-1 text-xs text-red-400">
            {errors.monthlyNetIncome.message}
          </p>
        )}
      </div>

      {/* Goal */}
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-1.5">
          Goal
        </label>
        <Controller
          control={control}
          name="goal"
          render={({ field }) => {
            const isPreset = GOALS.includes(field.value);
            return (
              <div className="space-y-2">
                <select
                  value={isPreset ? field.value : "__other__"}
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val === "__other__" ? "" : val);
                  }}
                  className="w-full rounded-lg border border-surface-border bg-surface-raised px-3 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                >
                  {GOALS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                  <option value="__other__">Other (type your own)</option>
                </select>
                {!isPreset && (
                  <input
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    placeholder="Describe your credit goal..."
                    className={`w-full rounded-lg border bg-surface-raised px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent ${errors.goal ? "border-red-500" : "border-surface-border"}`}
                  />
                )}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}
