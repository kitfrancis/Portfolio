"use client";

import { ReactNode } from "react";
import { ThemeProvider } from "@/components/ui/theme-provider";

export default function ThemeProviderWrapper({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}