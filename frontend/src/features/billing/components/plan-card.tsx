"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { badge, enter, primaryButton, tones } from "@/components/ui/styles";
import { formatRiel } from "@/lib/utils";
import type { Plan } from "../types";
import { Icon } from "./icons";

export function PlanCard({ plan, isCurrent, index }: { plan: Plan; isCurrent: boolean; index: number }) {
  const t = useTranslations("billing");
  const isFree = plan.price_khr === 0;
  const includes = [
    t("includes.tutorials"),
    t("includes.free_courses"),
    ...(isFree ? [] : [t("includes.plus_courses")]),
    t("ai_limit", { count: plan.ai_daily_limit }),
  ];

  return (
    <article
      // One card after the other.
      style={{ transitionDelay: `${index * 100}ms` }}
      className={`${enter} flex flex-col gap-4 rounded-lg border bg-surface p-5 ${isCurrent ? "border-brand ring-1 ring-brand" : "border-line"}`}
    >
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{plan.name}</h2>
        {isCurrent && <span className={`${badge} ${tones.brand}`}>{t("current")}</span>}
        {plan.code === "PLUS_SEMESTER" && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${tones.warning}`}>
            <Icon name="award" className="size-3.5" />
            {t("semester_offer")}
          </span>
        )}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2 border-b border-line pb-4">
        <span className="text-3xl font-bold tabular-nums">{formatRiel(plan.price_khr)}</span>
        <span className="text-sm text-muted">{plan.duration_days ? t("days", { count: plan.duration_days }) : t("forever")}</span>
      </p>
      <ul className="flex-1 space-y-3 text-sm">
        {includes.map((text) => (
          <li key={text} className="flex items-start gap-2">
            <Icon name="check" className={`mt-0.5 size-4 ${isFree ? "text-success" : "text-brand"}`} />
            {text}
          </li>
        ))}
      </ul>
      {!isFree && (
        <Link href={`/plans/${plan.id}`} aria-label={`${isCurrent ? t("extend") : t("choose")}: ${plan.name}`} className={`${primaryButton} w-full`}>
          {isCurrent ? t("extend") : t("choose")}
        </Link>
      )}
    </article>
  );
}
