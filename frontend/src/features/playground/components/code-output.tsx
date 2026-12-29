"use client";

import { useTranslations } from "next-intl";
import { code } from "@/components/ui/styles";
import { useRunError } from "../hooks/use-playground";
import type { RunResult } from "../types";

/** Output is shown as text, never as HTML. */
export function CodeOutput({ result }: { result: RunResult | null }) {
  const t = useTranslations("playground");
  const errorText = useRunError();
  return (
    <section aria-label={t("output")}>
      <h3 className="mb-1 text-sm font-medium">{t("output")}</h3>
      <pre aria-live="polite" className={`${code} min-h-16 break-words whitespace-pre-wrap`}>
        {result?.output}
        {result?.error && <span className="block text-danger">{errorText(result.error)}</span>}
        {!result && <span className="text-muted">{t("output_empty")}</span>}
        {result && !result.output && !result.error && <span className="text-muted">{t("no_output")}</span>}
      </pre>
    </section>
  );
}
