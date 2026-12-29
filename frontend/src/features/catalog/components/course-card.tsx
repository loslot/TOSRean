"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { focus, muted } from "@/components/ui/styles";
import { CourseCover } from "@/features/courses";
import type { CatalogCourse } from "../types";
import { AccessBadge } from "./access-badge";

export function CourseCard({ course }: { course: CatalogCourse }) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface hover:border-brand">
      <CourseCover url={course.thumbnail_url} className="w-full rounded-b-none" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <AccessBadge level={course.level} />
        </div>
        <h3 className="font-semibold break-words">
          {/* The link covers the whole card. */}
          <Link href={`/courses/${course.slug}`} className={`${focus} rounded-sm after:absolute after:inset-0`}>
            {course.title}
          </Link>
        </h3>
        <p className={`${muted} line-clamp-3 flex-1`}>{course.short_description}</p>
        <p className={muted}>
          {locale === "km" ? course.category.name_km : course.category.name_en} · {t(`level.${course.level}`)} · {t(`language.${course.language}`)}
        </p>
        <p className={muted}>
          {t("lessons", { count: course.lessons_count })} · {t("students", { count: course.students_count })}
        </p>
      </div>
    </article>
  );
}
