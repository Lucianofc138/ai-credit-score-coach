"use client";

import { HeroUIProvider } from "@heroui/react";
import { PersonasProvider } from "@/lib/context/personasContext";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <HeroUIProvider>
      <PersonasProvider>{children}</PersonasProvider>
    </HeroUIProvider>
  );
}
