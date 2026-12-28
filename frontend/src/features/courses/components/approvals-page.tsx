"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type { CourseFilters } from "../api";
import { useCourses } from "../hooks/use-courses";
import * as styles from "../styles";
import { CourseCover } from "./course-cover";
import { CourseList, StatusFilter } from "./course-list";
import { CourseReview } from "./course-review";
import { CourseStatusBadge } from "./course-status-badge";

export function ApprovalsPage() {
  const t = useTranslations("courses");
  const [filters, setFilters] = useState<CourseFilters>({ status: "PENDING", page: 1 });
  const [openId, setOpenId] = useState<number | null>(null);
  const query = useCourses("admin", filters);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t("approvals")}</h1>
      <StatusFilter value={filters.status} onChange={(status) => setFilters({ status, page: 1 })} />
      <CourseList query={query} empty={t("no_results")} onPage={(page) => setFilters((old) => ({ ...old, page }))}>
        {(course) => {
          const isOpen = course.id === openId;
          return (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <CourseCover url={course.thumbnail_url} className="w-28" />
                <div className="min-w-48 flex-1">
                  <h2 className="font-semibold">{course.title}</h2>
                  <p className={styles.muted}>
                    {course.instructor?.full_name} · {t("lessons", { count: course.lessons_count })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <CourseStatusBadge status={course.status} />
                  <button className={styles.secondaryButton} aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : course.id)}>
                    {isOpen ? t("close") : t("check")}
                  </button>
                </div>
              </div>
              {isOpen && <CourseReview courseId={course.id} />}
            </>
          );
        }}
      </CourseList>
    </main>
  );
}
