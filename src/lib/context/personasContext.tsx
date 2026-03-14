"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { mockPersonasList } from "@/lib/mocks/personas";
import type { FinancialSnapshot } from "@/types/financialSnapshot";

type PersonasContextValue = {
  personas: FinancialSnapshot[];
  setPersonas: Dispatch<SetStateAction<FinancialSnapshot[]>>;
};

const PersonasContext = createContext<PersonasContextValue | null>(null);

export function PersonasProvider({ children }: { children: ReactNode }) {
  const [personas, setPersonas] = useState<FinancialSnapshot[]>(mockPersonasList);

  const value = useMemo(
    () => ({
      personas,
      setPersonas,
    }),
    [personas],
  );

  return (
    <PersonasContext.Provider value={value}>{children}</PersonasContext.Provider>
  );
}

export function usePersonas() {
  const context = useContext(PersonasContext);

  if (!context) {
    throw new Error("usePersonas must be used within a PersonasProvider.");
  }

  return context;
}
