"use client";

import { useFieldArray, Controller } from "react-hook-form";
import type { WizardFormReturn } from "../WizardShell";

const MARK_TYPES = [
  { key: "late_payment", label: "Late Payment" },
  { key: "collection", label: "Collection" },
  { key: "bankruptcy", label: "Bankruptcy" },
  { key: "hard_inquiry", label: "Hard Inquiry" },
];

const STATUS_OPTIONS = [
  { key: "active", label: "Active" },
  { key: "resolved", label: "Resolved" },
  { key: "in_dispute", label: "In Dispute" },
];

const EMPTY_MARK = {
  type: "late_payment" as const,
  description: "",
  date: new Date().toISOString().split("T")[0],
  amount: undefined as number | undefined,
  status: "active" as const,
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

export function NegativeMarksStep({ form }: Props) {
  const {
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "negativeMarks",
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">
            Negative Marks
          </h2>
          <p className="text-sm text-text-muted mt-1">
            Optional — add up to 3 negative marks on your report
          </p>
        </div>
        <span className="text-sm text-text-muted">
          {fields.length}/3 marks
        </span>
      </div>

      {fields.length === 0 && (
        <div className="text-center py-10 text-text-muted border border-dashed border-surface-border rounded-xl">
          No negative marks added. Click below to add one, or submit your profile.
        </div>
      )}

      {fields.map((field, index) => (
        <div
          key={field.id}
          className="rounded-xl border border-surface-border bg-surface-raised p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-text-secondary">
              Mark {index + 1}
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
              <label className="block text-xs text-text-muted mb-1">Type</label>
              <Controller
                control={control}
                name={`negativeMarks.${index}.type`}
                render={({ field: f }) => (
                  <select value={f.value} onChange={(e) => f.onChange(e.target.value)} className={selectClass()}>
                    {MARK_TYPES.map((t) => (
                      <option key={t.key} value={t.key}>{t.label}</option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Status</label>
              <Controller
                control={control}
                name={`negativeMarks.${index}.status`}
                render={({ field: f }) => (
                  <select value={f.value} onChange={(e) => f.onChange(e.target.value)} className={selectClass()}>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-text-muted mb-1">Description</label>
            <Controller
              control={control}
              name={`negativeMarks.${index}.description`}
              render={({ field: f }) => (
                <input
                  {...f}
                  placeholder="e.g. Medical debt — sent to collections"
                  className={inputClass(!!errors.negativeMarks?.[index]?.description)}
                />
              )}
            />
            {errors.negativeMarks?.[index]?.description && (
              <p className="mt-1 text-xs text-red-400">
                {errors.negativeMarks[index].description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-text-muted mb-1">Date</label>
              <Controller
                control={control}
                name={`negativeMarks.${index}.date`}
                render={({ field: f }) => (
                  <input {...f} type="date" className={inputClass()} />
                )}
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1">Amount (optional)</label>
              <Controller
                control={control}
                name={`negativeMarks.${index}.amount`}
                render={({ field: f }) => (
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">$</span>
                    <input
                      type="number"
                      value={f.value != null ? f.value : ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        f.onChange(val === "" ? undefined : Number(val));
                      }}
                      className={`${inputClass()} pl-7`}
                    />
                  </div>
                )}
              />
            </div>
          </div>
        </div>
      ))}

      {fields.length < 3 && (
        <button
          type="button"
          onClick={() => append(EMPTY_MARK)}
          className="w-full rounded-xl border border-dashed border-surface-border py-3 text-sm text-text-muted hover:text-text-secondary hover:border-text-muted transition-colors cursor-pointer"
        >
          + Add a negative mark
        </button>
      )}
    </div>
  );
}
