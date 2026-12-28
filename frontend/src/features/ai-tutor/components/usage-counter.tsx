"use client";

import { useTranslations } from "next-intl";
import { useAiUsage } from "../hooks/use-ai-tutor";
import { muted } from "../styles";

export function UsageCounter() {
  const t = useTranslations("ai-tutor");
  const { data } = useAiUsage();
  if (!data) return null;
  const percent = data.daily_limit > 0 ? Math.min(100, (data.used_today / data.daily_limit) * 100) : 100;
  return (
    <div className="space-y-1">
      <p className={muted}>{t("usage", { used: data.used_today, limit: data.daily_limit })}</p>
      <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-line">
        <div className={`h-full ${percent >= 100 ? "bg-danger" : "bg-brand"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
