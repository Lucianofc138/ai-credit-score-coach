"use client";

import { useFieldArray, Controller } from "react-hook-form";
import type { WizardFormReturn } from "../WizardShell";

const LOAN_TYPES = [
  { key: "auto", label: "Auto" },
  { key: "student", label: "Student" },
  { key: "personal", label: "Personal" },
  { key: "mortgage", label: "Mortgage" },
];

const PAYMENT_HISTORY_OPTIONS = [
  { key: "always_on_time", label: "Always on time" },
  { key: "occasional_miss", label: "Occasional miss" },
  { key: "frequent_miss", label: "Frequent miss" },
];

const EMPTY_LOAN = {
  type: "personal" as const,
  lender: "",
  remainingBalance: 0,
  monthlyPayment: 0,
  monthsRemaining: 12,
  interestRate: 0.05,
  paymentHistory: "always_on_time" as const,
};

const baseInput =
  "w-full rounded-lg border bg-surface-raised px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent";

function inputClass(hasError = false) {
  return `${baseInput} ${hasError ? "border-red-500" : "border-surface-border"}`;
}

function selectClass(hasError = false) {
  return `${baseInput} ${hasError ? "border-red-500" : "border-surface-border"}`;
}

type Props = { form: WizardFormReturn };

export function LoansStep({ form }: Props) {
  const {
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "loans",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">Loans</h2>
          <p className="text-sm text-text-muted mt-1">Optional — add up to 3 loans</p>
        </div>
        <span className="text-sm text-text-muted">
          {fields.length}/3 loans
        </span>
      </div>

      {fields.length === 0 && (
        <div className="text-center py-10 text-text-muted border border-dashed border-surface-border rounded-xl">
          No loans added. Click below to add one, or skip to the next step.
        </div>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="rounded-xl border border-surface-border bg-surface-raised p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text-secondary">
              Loan {index + 1}
            </h3>
            <button
              type="button"
              onClick={() => remove(index)}
              className="text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Loan Type</label>
              <Controller
                control={control}
                name={`loans.${index}.type`}
                render={({ field: f }) => (
                  <select value={f.value} onChange={(e) => f.onChange(e.target.value)} className={selectClass()}>
                    {LOAN_TYPES.map((t) => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Lender</label>
              <Controller
                control={control}
                name={`loans.${index}.lender`}
                render={({ field: f }) => (
                  <input {...f} placeholder="e.g. FedLoan" className={inputClass(!!errors.loans?.[index]?.lender)} />
                )}
              />
              {errors.loans?.[index]?.lender && (
                <p className="mt-1 text-xs text-red-400">{errors.loans[index].lender.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Remaining Balance</label>
              <Controller
                control={control}
                name={`loans.${index}.remainingBalance`}
                render={({ field: f }) => (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">$</span>
                    <input
                      type="number"
                      value={f.value}
                      onChange={(e) => f.onChange(Number(e.target.value))}
                      className={`${inputClass()} pl-7`}
                    />
                  </div>
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Monthly Payment</label>
              <Controller
                control={control}
                name={`loans.${index}.monthlyPayment`}
                render={({ field: f }) => (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">$</span>
                    <input
                      type="number"
                      value={f.value}
                      onChange={(e) => f.onChange(Number(e.target.value))}
                      className={`${inputClass()} pl-7`}
                    />
                  </div>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Months Left</label>
              <Controller
                control={control}
                name={`loans.${index}.monthsRemaining`}
                render={({ field: f }) => (
                  <input
                    type="number"
                    value={f.value}
                    onChange={(e) => f.onChange(Number(e.target.value))}
                    className={inputClass()}
                  />
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">APR</label>
              <Controller
                control={control}
                name={`loans.${index}.interestRate`}
                render={({ field: f }) => (
                  <div className="relative">
                    <input
                      type="number"
                      value={Math.round(f.value * 10000) / 100}
                      onChange={(e) => f.onChange(Number(e.target.value) / 100)}
                      className={`${inputClass()} pr-7`}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">%</span>
                  </div>
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Payment History</label>
              <Controller
                control={control}
                name={`loans.${index}.paymentHistory`}
                render={({ field: f }) => (
                  <select value={f.value} onChange={(e) => f.onChange(e.target.value)} className={selectClass()}>
                    {PAYMENT_HISTORY_OPTIONS.map((o) => (
                      <option key={o.key} value={o.key}>{o.label}</option>
                    ))}
                  </select>
                )}
              />
            </div>
          </div>
        </div>
      ))}

      {fields.length < 3 && (
        <button
          type="button"
          onClick={() => append(EMPTY_LOAN)}
          className="w-full rounded-xl border border-dashed border-surface-border py-3 text-sm text-text-muted hover:text-text-secondary hover:border-text-muted transition-colors cursor-pointer"
        >
          + Add a loan
        </button>
      )}
    </div>
  );
}
