"use client";

import { ThemeProvider as NextThemes } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { applyTextSize, readTextSize } from "@/lib/text-size";

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => applyTextSize(readTextSize()), []);
  return <NextThemes attribute="data-theme">{children}</NextThemes>;
}
