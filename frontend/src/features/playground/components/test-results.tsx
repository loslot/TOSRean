"use client";

import { useTranslations } from "next-intl";
import type { TestResult } from "../types";

export function TestResults({ results }: { results: TestResult[] }) {
  const t = useTranslations("playground");
  if (results.length === 0) return null;
  const passed = results.filter((result) => result.pass).length;

  return (
    <section aria-live="polite">
      <h3 className="mb-1 text-sm font-medium">{t("passed", { passed, total: results.length })}</h3>
      <ul className="divide-y divide-line rounded-md border border-line text-sm">
        {results.map((result, index) => (
          <li key={index} className="flex gap-3 px-3 py-2">
            <span className={`w-14 shrink-0 font-semibold ${result.pass ? "text-success" : "text-danger"}`}>
              {result.pass ? t("pass") : t("fail")}
            </span>
            <span className="min-w-0 break-words">
              {result.name}
              {result.error && <code className="block text-xs text-muted">{result.error}</code>}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
