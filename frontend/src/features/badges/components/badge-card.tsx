"use client";

import { useLocale, useTranslations } from "next-intl";
import { card, muted } from "@/components/ui/styles";
import { formatDate } from "@/lib/utils";
import type { Badge } from "../types";

/** The number needed for the badge, on krama cloth once it is earned. */
export function BadgeMedal({ badge }: { badge: Badge }) {
  const isEarned = badge.earned_at !== null;
  return (
    <div aria-hidden="true" className={`flex size-20 shrink-0 items-center justify-center rounded-full ${isEarned ? "krama" : "border-2 border-dashed border-line"}`}>
      <span
        className={`flex size-13 items-center justify-center rounded-full font-bold tabular-nums ${isEarned ? "bg-brand text-on-brand" : "text-muted"}`}
      >
        {badge.rule_type === "QUIZ_PERFECT" ? "100%" : badge.rule_value}
      </span>
    </div>
  );
}

export function BadgeCard({ badge }: { badge: Badge }) {
  const t = useTranslations("badges");
  const locale = useLocale();
  const isKhmer = locale === "km";
  return (
    <article className={`${card} flex items-center gap-4`}>
      <BadgeMedal badge={badge} />
      <div className="min-w-0 space-y-1">
        <h2 className="font-semibold">{isKhmer ? badge.name_km : badge.name_en}</h2>
        <p className={muted}>{isKhmer ? badge.description_km : badge.description_en}</p>
        <p className={`text-sm ${badge.earned_at ? "text-success" : "text-muted"}`}>
          {badge.earned_at ? t("earned", { date: formatDate(badge.earned_at, locale) }) : t("not_earned")}
        </p>
      </div>
    </article>
  );
}
