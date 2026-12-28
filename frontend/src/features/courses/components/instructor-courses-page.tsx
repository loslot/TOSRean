"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import type { CourseFilters } from "../api";
import { useCourses } from "../hooks/use-courses";
import * as styles from "../styles";
import { CourseCover } from "./course-cover";
import { CourseList, StatusFilter } from "./course-list";
import { CourseStatusBadge } from "./course-status-badge";

export function InstructorCoursesPage() {
  const t = useTranslations("courses");
  const locale = useLocale();
  const [filters, setFilters] = useState<CourseFilters>({ status: "", q: "", page: 1 });
  const query = useCourses("instructor", filters);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q")).trim();
    setFilters((old) => ({ ...old, q, page: 1 }));
  }

  return (
    <main className={styles.page}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={styles.title}>{t("my_courses")}</h1>
        <Link href="/instructor/courses/new" className={styles.primaryButton}>
          {t("create")}
        </Link>
      </div>
      <form onSubmit={search} role="search" className="flex max-w-xl gap-2">
        <input name="q" type="search" maxLength={200} aria-label={t("search")} placeholder={t("search")} className={styles.input} />
        <button className={`${styles.secondaryButton} shrink-0`}>{t("search_button")}</button>
      </form>
      <StatusFilter value={filters.status} onChange={(status) => setFilters((old) => ({ ...old, status, page: 1 }))} />
      <CourseList
        query={query}
        empty={
          filters.q || filters.status ? (
            t("no_results")
          ) : (
            <>
              <p className="font-semibold">{t("no_courses")}</p>
              <p className={`${styles.muted} mt-1 mb-4`}>{t("no_courses_help")}</p>
              <Link href="/instructor/courses/new" className={styles.secondaryButton}>
                {t("create")}
              </Link>
            </>
          )
        }
        onPage={(page) => setFilters((old) => ({ ...old, page }))}
      >
        {(course) => (
          <div className="flex flex-col gap-4 sm:flex-row">
            <CourseCover url={course.thumbnail_url} className={`w-full sm:block sm:w-40 sm:self-start ${course.thumbnail_url ? "" : "hidden"}`} />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 font-semibold break-words">
                  <Link href={`/instructor/courses/${course.id}/edit`} className={`${styles.focus} rounded-sm underline-offset-4 hover:text-brand hover:underline`}>
                    {course.title}
                  </Link>
                </h2>
                <CourseStatusBadge status={course.status} />
              </div>
              <p className={`${styles.muted} line-clamp-2`}>{course.short_description}</p>
              <p className={styles.muted}>
                {locale === "km" ? course.category.name_km : course.category.name_en} · {t("lessons", { count: course.lessons_count })} ·{" "}
                {t("students", { count: course.students_count })}
              </p>
              {course.status === "REJECTED" && course.rejection_reason && (
                <p className="mt-2 rounded-md bg-danger-soft px-3 py-2 text-sm whitespace-pre-wrap text-danger">
                  {t("rejected_because", { reason: course.rejection_reason })}
                </p>
              )}
            </div>
          </div>
        )}
      </CourseList>
    </main>
  );
}
