"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { badge, card, link, muted, page, title, tones } from "@/components/ui/styles";
import { PlusGate } from "@/features/billing";
import { CourseCover, requiresPlus } from "@/features/courses";
import { EnrollButton } from "@/features/learning";
import { isSample } from "../api";
import { useCatalogCourse } from "../hooks/use-catalog";
import type { CatalogCourseDetail } from "../types";
import { AccessBadge } from "./access-badge";

export function CourseDetailPage({ slug }: { slug: string }) {
  const t = useTranslations("catalog");
  const course = useCatalogCourse(slug);
  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <Link href="/courses" className={`${link} text-sm`}>
        {t("back")}
      </Link>
      <QueryView query={course}>{(data) => <Detail course={data} />}</QueryView>
    </main>
  );
}

function Detail({ course }: { course: CatalogCourseDetail }) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className={`${title} text-3xl`}>{course.title}</h1>
          <p className="max-w-prose text-lg text-muted">{course.short_description}</p>
        </div>
        {course.description && (
          <section className="space-y-2">
            <h2 className="text-lg font-semibold">{t("learn")}</h2>
            <p className="max-w-prose whitespace-pre-wrap">{course.description}</p>
          </section>
        )}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("content")}</h2>
          {course.sections.map((section) => (
            <div key={section.id} className="rounded-lg border border-line bg-surface">
              <h3 className="border-b border-line px-4 py-3 font-semibold">{section.title}</h3>
              <ul className="divide-y divide-line">
                {section.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                    <span className={`${badge} ${tones.neutral}`}>{t(`lesson_type.${lesson.type}`)}</span>
                    <span className="min-w-0 flex-1 break-words">{lesson.title}</span>
                    {lesson.is_preview && (
                      <Link href={`/lessons/${lesson.id}/preview`} className={`${link} text-sm`} aria-label={t("preview_label", { title: lesson.title })}>
                        {t("preview")}
                      </Link>
                    )}
                    {lesson.duration_minutes && <span className={muted}>{t("minutes", { count: lesson.duration_minutes })}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <section className="space-y-1">
          <h2 className="text-lg font-semibold">{t("instructor")}</h2>
          <p className="font-medium">{course.instructor.full_name}</p>
          {course.instructor.bio && <p className={`${muted} max-w-prose whitespace-pre-wrap`}>{course.instructor.bio}</p>}
        </section>
      </div>
      <aside className={`${card} order-first space-y-4 lg:sticky lg:top-6 lg:order-none`}>
        <CourseCover url={course.thumbnail_url} className="w-full" />
        <AccessBadge level={course.level} />
        {requiresPlus(course.level) ? (
          <PlusGate>
            <EnrollButton courseId={course.id} />
          </PlusGate>
        ) : (
          <EnrollButton courseId={course.id} />
        )}
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">{t("filter.category")}</dt>
          <dd>{locale === "km" ? course.category.name_km : course.category.name_en}</dd>
          <dt className="text-muted">{t("filter.level")}</dt>
          <dd>{t(`level.${course.level}`)}</dd>
          <dt className="text-muted">{t("filter.language")}</dt>
          <dd>{t(`language.${course.language}`)}</dd>
          <dt className="text-muted">{t("content")}</dt>
          <dd>{t("lessons", { count: course.lessons_count })}</dd>
          <dt className="text-muted">{t("joined")}</dt>
          <dd>{t("students", { count: course.students_count })}</dd>
        </dl>
      </aside>
    </div>
  );
}
