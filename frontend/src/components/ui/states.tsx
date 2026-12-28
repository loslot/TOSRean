"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import { useApiError } from "@/lib/hooks";
import { card, primaryButton, secondaryButton } from "./styles";

/** Shown while a page has no backend yet. */
export function SampleNotice({ show }: { show: boolean }) {
  const t = useTranslations("common");
  if (!show) return null;
  return (
    <p role="note" className="rounded-md bg-warning-soft px-4 py-2 text-sm text-warning print:hidden">
      {t("sample")}
    </p>
  );
}

type Props<T> = { query: UseQueryResult<T>; children: (data: T) => ReactNode };

/** Loading, error, or the data. */
export function QueryView<T>({ query, children }: Props<T>) {
  const t = useTranslations("common");
  const errorMessage = useApiError();

  if (query.isPending) {
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">{t("loading")}</span>
        {[1, 2, 3].map((row) => (
          <div key={row} className="h-24 rounded-lg border border-line bg-surface motion-safe:animate-pulse" />
        ))}
      </div>
    );
  }
  if (query.isError) {
    const isLoggedOut = query.error instanceof ApiError && query.error.status === 401;
    return (
      <div role="alert" className={`${card} space-y-4 py-10 text-center`}>
        <p>{errorMessage(query.error)}</p>
        {isLoggedOut ? (
          <Link href="/login" className={primaryButton}>
            {t("nav.login")}
          </Link>
        ) : (
          <button type="button" className={secondaryButton} onClick={() => query.refetch()}>
            {t("try_again")}
          </button>
        )}
      </div>
    );
  }
  return children(query.data);
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className={`${card} py-10 text-center`}>{children}</div>;
}

type TabsProps<T extends string> = { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void };

export function Tabs<T extends string>({ label, value, options, onChange }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-10 whitespace-nowrap border-b-2 border-transparent px-3 text-sm text-muted hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand aria-pressed:border-brand aria-pressed:font-semibold aria-pressed:text-brand"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

type PagerProps = { meta: { current_page: number; last_page: number }; onPage: (page: number) => void };

export function Pager({ meta, onPage }: PagerProps) {
  const t = useTranslations("common");
  if (meta.last_page <= 1) return null;
  const { current_page: page, last_page: last } = meta;
  return (
    <nav aria-label={t("pages")} className="flex items-center justify-center gap-3 text-sm">
      <button type="button" className={secondaryButton} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        {t("previous")}
      </button>
      {t("page_of", { page, total: last })}
      <button type="button" className={secondaryButton} disabled={page >= last} onClick={() => onPage(page + 1)}>
        {t("next")}
      </button>
    </nav>
  );
}
