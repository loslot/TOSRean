"use client";

import { useTranslations } from "next-intl";
import { badge, primaryButton, tones } from "@/components/ui/styles";
import { formatRiel } from "@/lib/utils";
import type { Plan } from "../types";

export function PlanCard({ plan, isCurrent, onChoose }: { plan: Plan; isCurrent: boolean; onChoose: () => void }) {
  const t = useTranslations("billing");
  return (
    <article className={`flex flex-col gap-4 rounded-lg border bg-surface p-6 ${isCurrent ? "border-brand" : "border-line"}`}>
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2 className="font-semibold">{plan.name}</h2>
        {isCurrent && <span className={`${badge} ${tones.brand}`}>{t("current")}</span>}
      </div>
      <p>
        <span className="text-3xl font-bold tabular-nums">{formatRiel(plan.price_khr)}</span>
        {plan.duration_days && <span className="block text-sm text-muted">{t("days", { count: plan.duration_days })}</span>}
      </p>
      <ul className="flex-1 list-disc space-y-1 pl-5">
        <li>{t("includes.tutorials")}</li>
        <li>{t("includes.free_courses")}</li>
        {plan.code !== "FREE" && <li className="font-semibold">{t("includes.plus_courses")}</li>}
        <li>{t("ai_limit", { count: plan.ai_daily_limit })}</li>
      </ul>
      {plan.price_khr > 0 && (
        <button type="button" className={primaryButton} onClick={onChoose}>
          {isCurrent ? t("extend") : t("choose")}
        </button>
      )}
    </article>
  );
}
