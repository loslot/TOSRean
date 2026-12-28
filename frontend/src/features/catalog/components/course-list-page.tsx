"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, Pager, QueryView, SampleNotice } from "@/components/ui/states";
import { page, title } from "@/components/ui/styles";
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
      <h1 className={title}>{t("courses")}</h1>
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
