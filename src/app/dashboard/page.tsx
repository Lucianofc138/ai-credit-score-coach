"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useSnapshot } from "@/lib/context/snapshotContext";
import type { FullAnalysis } from "@/lib/schemas/analysis";
import { ScoreDiagnosis } from "@/components/results/ScoreDiagnosis";
import { ActionPlan } from "@/components/results/ActionPlan";
import { ScoreProjectionChart } from "@/components/results/ScoreProjectionChart";
import { ChatPanel } from "@/components/chat/ChatPanel";

type Tab = "diagnosis" | "plan" | "projections" | "chat";

const TAB_ICONS: Record<Tab, React.ReactNode> = {
  diagnosis: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  plan: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  ),
  projections: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  chat: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
};

const TABS: { key: Tab; label: string; shortLabel?: string; mobileOnly?: boolean }[] = [
  { key: "diagnosis", label: "Diagnosis" },
  { key: "plan", label: "Action Plan", shortLabel: "Plan" },
  { key: "projections", label: "Projections" },
  { key: "chat", label: "AI Coach", shortLabel: "AI", mobileOnly: true },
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
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);

  const handleAskAI = useCallback((question: string) => {
    setPendingQuestion(question);
    // On mobile (no sidebar), switch to chat tab
    if (window.innerWidth < 1024) {
      setActiveTab("chat");
    }
  }, []);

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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/"
                className="text-xs text-text-muted hover:text-text-secondary transition-colors mb-2 inline-block"
              >
                &#x21bb; New Analysis
              </Link>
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
            <span className="inline-flex items-center gap-1.5 text-xs text-text-muted italic whitespace-nowrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 opacity-60">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              Educational tool only
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-6 flex flex-col lg:flex-row gap-6">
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
                      tab.mobileOnly ? "lg:hidden" : ""
                    } ${
                      activeTab === tab.key
                        ? "text-brand-400"
                        : "text-text-muted hover:text-text-secondary"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {TAB_ICONS[tab.key]}
                      <span className="sm:hidden">{tab.shortLabel ?? tab.label}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </span>
                    {activeTab === tab.key && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              {activeTab === "diagnosis" && (
                <ScoreDiagnosis diagnosis={analysis.diagnosis} onAskAI={handleAskAI} />
              )}
              {activeTab === "plan" && (
                <ActionPlan actionPlan={analysis.actionPlan} onAskAI={handleAskAI} />
              )}
              {activeTab === "projections" && (
                <ScoreProjectionChart projections={analysis.projections} />
              )}
            </>
          )}
        </div>

        {/* Chat panel */}
        {analysis && !loading && (
          <div className={`${activeTab === "chat" ? "block" : "hidden"} lg:block w-full lg:w-80 shrink-0`}>
            <div className="lg:sticky lg:top-6 rounded-xl border border-surface-border bg-surface-raised p-4 h-[calc(100vh-14rem)] lg:h-[calc(100vh-8rem)]">
              <ChatPanel
                snapshot={snapshot}
                analysis={analysis}
                pendingQuestion={pendingQuestion}
                onQuestionSent={() => setPendingQuestion(null)}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
