"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, Pager, QueryView } from "@/components/ui/states";
import { link, page, secondaryButton, title } from "@/components/ui/styles";
import { useCatalog } from "../hooks/use-catalog";
import { NO_FILTERS } from "../schemas";
import { CourseCard } from "./course-card";
import { CourseFilters } from "./course-filters";

export function CourseListPage() {
  const t = useTranslations("catalog");
  const [filters, setFilters] = useState(NO_FILTERS);
  // A new key empties the search field, which keeps its own text.
  const [formKey, setFormKey] = useState(0);
  const courses = useCatalog(filters);
  const isFiltered = !!(filters.q || filters.category || filters.level || filters.language);

  function clear() {
    setFilters((old) => ({ ...NO_FILTERS, sort: old.sort }));
    setFormKey((old) => old + 1);
  }

  return (
    <main className={page}>
      <div className="max-w-prose space-y-2">
        <h1 className={title}>{t("courses")}</h1>
        <p className="text-muted">
          {t.rich("access.help", {
            tutorials: (text) => <Link href="/tutorials" className={link}>{text}</Link>,
            plans: (text) => <Link href="/plans" className={link}>{text}</Link>,
          })}
        </p>
      </div>
      <CourseFilters key={formKey} filters={filters} onChange={(change) => setFilters((old) => ({ ...old, page: 1, ...change }))} />
      <QueryView query={courses}>
        {({ data, meta }) => (
          <>
            {data.length === 0 ? (
              <Empty>
                <p>{t(isFiltered ? "no_results" : "no_courses")}</p>
                {isFiltered && (
                  <button type="button" className={`${secondaryButton} mt-4`} onClick={clear}>
                    {t("clear_filters")}
                  </button>
                )}
              </Empty>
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
