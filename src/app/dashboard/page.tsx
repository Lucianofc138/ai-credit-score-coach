"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import { useSnapshot } from "@/lib/context/snapshotContext";
import type { FullAnalysis } from "@/lib/schemas/analysis";
import { ScoreDiagnosis } from "@/components/results/ScoreDiagnosis";
import { ActionPlan } from "@/components/results/ActionPlan";
import { ScoreProjectionChart } from "@/components/results/ScoreProjectionChart";

type Tab = "diagnosis" | "plan" | "projections";

const TABS: { key: Tab; label: string }[] = [
  { key: "diagnosis", label: "Diagnosis" },
  { key: "plan", label: "Action Plan" },
  { key: "projections", label: "Projections" },
];

function LoadingSkeleton() {
  const messages = [
    "Analyzing your credit profile...",
    "Identifying key factors...",
    "Building your action plan...",
    "Projecting score improvements...",
  ];
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-surface-border" />
        <div className="absolute inset-0 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
      <p className="text-sm text-text-secondary animate-pulse">
        {messages[msgIndex]}
      </p>
    </div>
  );
}

function ErrorDisplay({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="w-12 h-12 rounded-full bg-red-950/30 flex items-center justify-center mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <p className="text-sm text-text-secondary mb-4 text-center max-w-md">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { snapshot, analysis, setAnalysis } = useSnapshot();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("diagnosis");

  const runAnalysis = useCallback(async () => {
    if (!snapshot) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(snapshot),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      const data: FullAnalysis = await res.json();
      setAnalysis(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't generate your analysis right now. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [snapshot, setAnalysis]);

  useEffect(() => {
    if (!snapshot) {
      router.replace("/");
      return;
    }
    if (!analysis) {
      runAnalysis();
    }
  }, [snapshot, analysis, router, runAnalysis]);

  if (!snapshot) return null;

  return (
    <main className="min-h-screen bg-surface">
      {/* Header */}
      <div className="border-b border-surface-border bg-surface">
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => router.push("/intake")}
                className="text-xs text-text-muted hover:text-text-secondary transition-colors mb-2 cursor-pointer"
              >
                &larr; Edit snapshot
              </button>
              <h1 className="text-xl font-bold text-text-primary">
                {snapshot.name}&apos;s Credit Analysis
              </h1>
              <p className="text-sm text-text-muted mt-0.5">
                Current score:{" "}
                <span className="font-semibold text-text-secondary">
                  {snapshot.creditScore}
                </span>
                {" · "}
                Goal: {snapshot.goal}
              </p>
            </div>
            <div className="text-xs text-text-muted bg-surface-raised border border-surface-border rounded-lg px-3 py-1.5">
              Educational tool only
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6 flex gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {loading && <LoadingSkeleton />}
          {error && <ErrorDisplay message={error} onRetry={runAnalysis} />}

          {analysis && !loading && (
            <>
              {/* Tabs */}
              <div className="flex gap-1 mb-6 border-b border-surface-border">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2.5 text-sm font-medium transition-colors relative cursor-pointer ${
                      activeTab === tab.key
                        ? "text-brand-400"
                        : "text-text-muted hover:text-text-secondary"
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.key && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              {activeTab === "diagnosis" && (
                <ScoreDiagnosis diagnosis={analysis.diagnosis} />
              )}
              {activeTab === "plan" && (
                <ActionPlan actionPlan={analysis.actionPlan} />
              )}
              {activeTab === "projections" && (
                <ScoreProjectionChart projections={analysis.projections} />
              )}
            </>
          )}
        </div>

        {/* Chat panel placeholder — Phase 5 */}
        {analysis && !loading && (
          <div className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-6 rounded-xl border border-surface-border bg-surface-raised p-4 h-[calc(100vh-8rem)]">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <h3 className="text-sm font-semibold text-text-primary">
                  AI Coach
                </h3>
              </div>
              <p className="text-xs text-text-muted">
                Chat coming in next phase — ask follow-up questions about your plan.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
