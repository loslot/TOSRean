"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, Pager, QueryView, SampleNotice } from "@/components/ui/states";
import { link, page, title } from "@/components/ui/styles";
import { isSample } from "../api";
import { useCatalog } from "../hooks/use-catalog";
import { NO_FILTERS } from "../schemas";
import { CourseCard } from "./course-card";
import { CourseFilters } from "./course-filters";

export function CourseListPage() {
  const t = useTranslations("catalog");
  const [filters, setFilters] = useState(NO_FILTERS);
  const courses = useCatalog(filters);

  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <div className="max-w-prose space-y-2">
        <h1 className={title}>{t("courses")}</h1>
        <p className="text-muted">
          {t.rich("access.help", {
            tutorials: (text) => <Link href="/tutorials" className={link}>{text}</Link>,
            plans: (text) => <Link href="/plans" className={link}>{text}</Link>,
          })}
        </p>
      </div>
      <CourseFilters filters={filters} onChange={(change) => setFilters((old) => ({ ...old, page: 1, ...change }))} />
      <QueryView query={courses}>
        {({ data, meta }) => (
          <>
            {data.length === 0 ? (
              <Empty>{t("no_results")}</Empty>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
            <Pager meta={meta} onPage={(number) => setFilters((old) => ({ ...old, page: number }))} />
          </>
        )}
      </QueryView>
    </main>
  );
}
