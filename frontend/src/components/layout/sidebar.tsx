"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const AREAS = {
  instructor: [
    { href: "/instructor/courses", label: "my_courses" },
    { href: "/instructor/courses/new", label: "create_course" },
  ],
  admin: [
    { href: "/admin/approvals", label: "approvals" },
    { href: "/admin/users", label: "users" },
    { href: "/admin/payments", label: "payments" },
  ],
} as const;

/** A column beside the page on wide screens, a scrolling row above it on phones. */
export function Sidebar({ area }: { area: keyof typeof AREAS }) {
  const t = useTranslations("common.sidebar");
  const pathname = usePathname();
  const matches = AREAS[area].filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`));
  // "/instructor/courses/new" also starts with "/instructor/courses", so the longest match wins.
  const active = matches.toSorted((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav aria-label={t(area)} className="shrink-0 border-b border-line px-4 py-2 md:w-56 md:border-r md:border-b-0 md:py-8">
      <p className="mb-2 hidden px-3 text-sm font-semibold md:block">{t(area)}</p>
      <ul className="flex gap-1 overflow-x-auto md:flex-col">
        {AREAS[area].map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === active ? "page" : undefined}
              className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand ${href === active ? "bg-brand-soft font-semibold text-brand" : "text-muted hover:bg-brand-soft hover:text-foreground"}`}
            >
              {t(label)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
