"use client";

import { useLocale, useTranslations } from "next-intl";
import type { FormEvent } from "react";
import { input, secondaryButton } from "@/components/ui/styles";
import { useCategories } from "@/features/courses";
import { LEVELS, SORTS } from "../schemas";
import type { CatalogFilters } from "../types";

type Props = { filters: CatalogFilters; onChange: (change: Partial<CatalogFilters>) => void };

export function CourseFilters({ filters, onChange }: Props) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const categories = useCategories();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onChange({ q: String(new FormData(event.currentTarget).get("q")).trim() });
  }

  const select = (name: "category" | "level" | "language" | "sort", options: { value: string; label: string }[]) => (
    <select
      aria-label={t(`filter.${name}`)}
      className={`${input} sm:w-auto`}
      value={filters[name]}
      onChange={(event) => onChange({ [name]: event.target.value })}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  return (
    <div className="space-y-3">
      <form onSubmit={search} role="search" className="flex max-w-xl gap-2">
        <input name="q" type="search" maxLength={200} defaultValue={filters.q} aria-label={t("search")} placeholder={t("search")} className={input} />
        <button className={`${secondaryButton} shrink-0`}>{t("search_button")}</button>
      </form>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {select("category", [
          { value: "", label: t("all_categories") },
          ...(categories.data ?? []).map((category) => ({ value: category.slug ?? "", label: locale === "km" ? category.name_km : category.name_en })),
        ])}
        {select("level", [{ value: "", label: t("all_levels") }, ...LEVELS.map((value) => ({ value, label: t(`level.${value}`) }))])}
        {select("language", [
          { value: "", label: t("all_languages") },
          { value: "km", label: t("language.km") },
          { value: "en", label: t("language.en") },
        ])}
        {select("sort", SORTS.map((value) => ({ value, label: t(`sort.${value}`) })))}
      </div>
    </div>
  );
}
