"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { badge, card, focus, muted, page, primaryButton, title, tones } from "@/components/ui/styles";
import type { Locale } from "@/lib/locale";
import { TUTORIALS } from "../content";

export function TutorialListPage() {
  const t = useTranslations("tutorials");
  const locale = useLocale() as Locale;
  return (
    <main className={page}>
      <div className="max-w-prose space-y-2">
        <h1 className={title}>{t("title")}</h1>
        <p className="text-muted">{t("help")}</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {TUTORIALS.map((tutorial) => (
          <li key={tutorial.slug} className={`${card} relative flex flex-col gap-3 hover:border-brand`}>
            <span className={`${badge} ${tones.success} self-start`}>{t("free")}</span>
            <h2 className="text-lg font-semibold">
              {/* The link covers the whole card. */}
              <Link href={`/tutorials/${tutorial.slug}`} className={`${focus} rounded-sm after:absolute after:inset-0`}>
                {tutorial.title[locale]}
              </Link>
            </h2>
            <p className="flex-1">{tutorial.summary[locale]}</p>
            <p className={muted}>{t("steps", { count: tutorial.steps.length })} · {t("quiz")}</p>
          </li>
        ))}
      </ul>
      <NextCourses />
    </main>
  );
}

export function NextCourses() {
  const t = useTranslations("tutorials");
  return (
    <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
      <p className="max-w-prose">{t("next_courses")}</p>
      <Link href="/courses" className={primaryButton}>
        {t("browse")}
      </Link>
    </div>
  );
}
