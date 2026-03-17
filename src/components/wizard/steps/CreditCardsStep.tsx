"use client";

import { useFieldArray, Controller } from "react-hook-form";
import type { WizardFormReturn } from "../WizardShell";

const PAYMENT_HISTORY_OPTIONS = [
  { key: "always_on_time", label: "Always on time" },
  { key: "occasional_miss", label: "Occasional miss" },
  { key: "frequent_miss", label: "Frequent miss" },
];

const EMPTY_CARD = {
  name: "",
  balance: 0,
  creditLimit: 1000,
  minimumPayment: 25,
  interestRate: 0.1999,
  paymentHistory: "always_on_time" as const,
  accountAgeMonths: 12,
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

export function CreditCardsStep({ form }: Props) {
  const {
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "creditCards",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">
          Credit Cards
        </h2>
        <span className="text-sm text-text-muted">
          {fields.length}/5 cards
        </span>
      </div>

      {errors.creditCards?.message && (
        <p className="text-sm text-red-400">{errors.creditCards.message}</p>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="rounded-xl border border-surface-border bg-surface-raised p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text-secondary">
              Card {index + 1}
            </h3>
            {fields.length > 1 && (
              <button
                type="button"
                onClick={() => remove(index)}
                className="text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1">Card Name</label>
            <Controller
              control={control}
              name={`creditCards.${index}.name`}
              render={({ field: f }) => (
                <input {...f} placeholder="e.g. Chase Freedom" className={inputClass(!!errors.creditCards?.[index]?.name)} />
              )}
            />
            {errors.creditCards?.[index]?.name && (
              <p className="mt-1 text-xs text-red-400">{errors.creditCards[index].name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Balance</label>
              <Controller
                control={control}
                name={`creditCards.${index}.balance`}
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
              <label className="block text-xs text-text-muted mb-1">Credit Limit</label>
              <Controller
                control={control}
                name={`creditCards.${index}.creditLimit`}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Min Payment</label>
              <Controller
                control={control}
                name={`creditCards.${index}.minimumPayment`}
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
              <label className="block text-xs text-text-muted mb-1">APR</label>
              <Controller
                control={control}
                name={`creditCards.${index}.interestRate`}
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Payment History</label>
              <Controller
                control={control}
                name={`creditCards.${index}.paymentHistory`}
                render={({ field: f }) => (
                  <select value={f.value} onChange={(e) => f.onChange(e.target.value)} className={selectClass()}>
                    {PAYMENT_HISTORY_OPTIONS.map((o) => (
                      <option key={o.key} value={o.key}>{o.label}</option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Account Age (months)</label>
              <Controller
                control={control}
                name={`creditCards.${index}.accountAgeMonths`}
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
          </div>
        </div>
      ))}

      {fields.length < 5 && (
        <button
          type="button"
          onClick={() => append(EMPTY_CARD)}
          className="w-full rounded-xl border border-dashed border-surface-border py-3 text-sm text-text-muted hover:text-text-secondary hover:border-text-muted transition-colors cursor-pointer"
        >
          + Add another card
        </button>
      )}
    </div>
  );
}
