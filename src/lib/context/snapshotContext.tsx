"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { FinancialSnapshot } from "@/types/financialSnapshot";
import type { FullAnalysis } from "@/lib/schemas/analysis";

type SnapshotContextValue = {
  snapshot: FinancialSnapshot | null;
  setSnapshot: (snapshot: FinancialSnapshot) => void;
  analysis: FullAnalysis | null;
  setAnalysis: (analysis: FullAnalysis) => void;
  reset: () => void;
};

const SnapshotContext = createContext<SnapshotContextValue | null>(null);

export function SnapshotProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<FinancialSnapshot | null>(null);
  const [analysis, setAnalysis] = useState<FullAnalysis | null>(null);

  const handleSetSnapshot = (newSnapshot: FinancialSnapshot) => {
    setSnapshot(newSnapshot);
    setAnalysis(null);
  };

  const value = useMemo(
    () => ({
      snapshot,
      setSnapshot: handleSetSnapshot,
      analysis,
      setAnalysis,
      reset: () => {
        setSnapshot(null);
        setAnalysis(null);
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [snapshot, analysis],
  );

  return (
    <SnapshotContext.Provider value={value}>{children}</SnapshotContext.Provider>
  );
}

export function useSnapshot() {
  const context = useContext(SnapshotContext);
  if (!context) {
    throw new Error("useSnapshot must be used within a SnapshotProvider.");
  }
  return context;
}
