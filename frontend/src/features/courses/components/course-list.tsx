"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import type { CourseFilters } from "../api";
import { useCourseError, type useCourses } from "../hooks/use-courses";
import * as styles from "../styles";
import type { Course, CourseStatus } from "../types";

const STATUSES: CourseStatus[] = ["DRAFT", "PENDING", "PUBLISHED", "REJECTED"];

type FilterProps = { value: CourseFilters["status"]; onChange: (status: CourseFilters["status"]) => void };

export function StatusFilter({ value, onChange }: FilterProps) {
  const t = useTranslations("courses");
  return (
    <div role="group" aria-label={t("filter_status")} className="flex gap-1 overflow-x-auto border-b border-line">
      {(["", ...STATUSES] as const).map((status) => (
        <button
          key={status}
          type="button"
          aria-pressed={status === value}
          onClick={() => onChange(status)}
          className="min-h-10 whitespace-nowrap border-b-2 border-transparent px-3 text-sm text-muted hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:font-semibold aria-pressed:text-brand"
        >
          {status ? t(`status.${status}`) : t("all")}
        </button>
      ))}
    </div>
  );
}

type Props = {
  query: ReturnType<typeof useCourses>;
  empty: ReactNode;
  onPage: (page: number) => void;
  children: (course: Course) => ReactNode;
};

/** Loading, error, empty, list and page buttons for both course lists. */
export function CourseList({ query, empty, onPage, children }: Props) {
  const t = useTranslations("courses");

  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={() => query.refetch()} />;

  const { data, meta } = query.data;
  return (
    <>
      {data.length === 0 && <div className={`${styles.card} py-10 text-center`}>{empty}</div>}
      <ul className="space-y-3">
        {data.map((course) => (
          <li key={course.id} className={styles.card}>
            {children(course)}
          </li>
        ))}
      </ul>
      {meta.last_page > 1 && (
        <nav aria-label={t("pages")} className="flex items-center justify-center gap-3 text-sm">
          <button
            className={styles.secondaryButton}
            disabled={meta.current_page <= 1}
            onClick={() => onPage(meta.current_page - 1)}
          >
            {t("previous")}
          </button>
          {t("page_of", { page: meta.current_page, total: meta.last_page })}
          <button
            className={styles.secondaryButton}
            disabled={meta.current_page >= meta.last_page}
            onClick={() => onPage(meta.current_page + 1)}
          >
            {t("next")}
          </button>
        </nav>
      )}
    </>
  );
}

export function Loading() {
  const t = useTranslations("courses");
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{t("loading")}</span>
      {[1, 2, 3].map((row) => (
        <div key={row} className="h-28 rounded-lg border border-line bg-surface motion-safe:animate-pulse" />
      ))}
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const t = useTranslations("courses");
  const errorMessage = useCourseError();
  const isLoggedOut = error instanceof ApiError && error.status === 401;
  return (
    <div role="alert" className={`${styles.card} space-y-4 py-10 text-center`}>
      <p>{errorMessage(error)}</p>
      {isLoggedOut ? (
        <Link href="/login" className={styles.primaryButton}>
          {t("login")}
        </Link>
      ) : (
        <button className={styles.secondaryButton} onClick={onRetry}>
          {t("try_again")}
        </button>
      )}
    </div>
  );
}
