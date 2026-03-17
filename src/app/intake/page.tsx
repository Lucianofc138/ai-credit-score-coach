"use client";

import { WizardShell } from "@/components/wizard/WizardShell";
import Link from "next/link";

export default function IntakePage() {
  return (
    <main className="min-h-screen bg-surface">
      <div className="mx-auto max-w-2xl px-4 pt-8">
        <Link
          href="/"
          className="text-sm text-text-muted hover:text-text-secondary transition-colors"
        >
          &larr; Back to home
        </Link>
        <h1 className="text-2xl font-bold text-text-primary mt-3 mb-1">
          Financial Snapshot
        </h1>
        <p className="text-sm text-text-secondary mb-8">
          Tell us about your financial picture. All data stays in your browser.
        </p>
      </div>
      <WizardShell />
    </main>
  );
}
