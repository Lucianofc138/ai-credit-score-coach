"use client";

import { HeroUIProvider } from "@heroui/react";
import { ThemeProvider } from "next-themes";
import { PersonasProvider } from "@/lib/context/personasContext";
import { SnapshotProvider } from "@/lib/context/snapshotContext";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
      <HeroUIProvider>
        <PersonasProvider>
          <SnapshotProvider>{children}</SnapshotProvider>
        </PersonasProvider>
      </HeroUIProvider>
    </ThemeProvider>
  );
}
