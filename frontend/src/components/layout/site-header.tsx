"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { focus } from "@/components/ui/styles";
import { AccountButton, useSession } from "@/features/auth";
import { LOCALES, saveLocale } from "@/lib/locale";

const LINKS = [
  { href: "/tutorials", label: "tutorials" },
  { href: "/courses", label: "courses" },
  { href: "/playground", label: "playground" },
  { href: "/plans", label: "plans" },
] as const;

type Role = "GUEST" | "STUDENT" | "INSTRUCTOR" | "ADMIN";
type MenuLink = { href: string; label: "my_courses" | "badges" | "verify" | "teach_courses" | "approvals" | "users" | "payments" | "profile" | "settings"; roles?: Role[] };

/** Links without roles are for everybody. This only hides links: the server checks the role. */
const MENU: { group: "learning" | "teaching" | "admin" | "account"; links: MenuLink[] }[] = [
  {
    group: "learning",
    links: [
      { href: "/my-courses", label: "my_courses", roles: ["STUDENT"] },
      { href: "/badges", label: "badges", roles: ["STUDENT"] },
      { href: "/verify", label: "verify" },
    ],
  },
  { group: "teaching", links: [{ href: "/instructor/courses", label: "teach_courses", roles: ["INSTRUCTOR"] }] },
  {
    group: "admin",
    links: [
      { href: "/admin/approvals", label: "approvals", roles: ["ADMIN"] },
      { href: "/admin/users", label: "users", roles: ["ADMIN"] },
      { href: "/admin/payments", label: "payments", roles: ["ADMIN"] },
    ],
  },
  {
    group: "account",
    links: [
      { href: "/profile", label: "profile", roles: ["STUDENT", "INSTRUCTOR", "ADMIN"] },
      { href: "/settings", label: "settings" },
    ],
  },
];

export function SiteHeader() {
  const t = useTranslations("common.nav");
  const pathname = usePathname();

  return (
    <header className="border-b border-line bg-surface print:hidden">
      <div className="krama h-3" />
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2">
        <Link href="/" className={`rounded-sm text-lg font-bold tracking-tight ${focus}`}>
          TOS<span className="text-brand">Rean</span>
        </Link>
        <nav aria-label={t("main")} className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {LINKS.map(({ href, label }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-sm focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand ${isActive ? "font-semibold text-brand" : "text-muted hover:text-foreground"}`}
              >
                {t(label)}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <LanguageSwitch />
          {/* A new key closes the menu after navigation. */}
          <Menu key={pathname} />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}

function Menu() {
  const t = useTranslations("common.nav");
  const role = useSession().data?.role ?? "GUEST";
  const groups = MENU.map(({ group, links }) => ({ group, links: links.filter(({ roles }) => !roles || roles.includes(role)) })).filter(
    ({ links }) => links.length > 0,
  );
  return (
    <details
      className="group relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }}
    >
      <summary className={`flex min-h-10 cursor-pointer list-none items-center rounded-md px-3 text-sm text-muted group-open:text-brand hover:text-foreground ${focus}`}>
        {t("menu")}
      </summary>
      <nav
        aria-label={t("menu")}
        className="absolute right-0 z-20 mt-2 max-h-[70vh] w-56 space-y-3 overflow-y-auto rounded-lg border border-line bg-surface p-3 shadow-xl"
      >
        {groups.map(({ group, links }) => (
          <div key={group}>
            <p className="px-2 text-xs font-semibold text-muted">{t(group)}</p>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={`block rounded-md px-2 py-2 text-sm hover:bg-brand-soft ${focus}`}>
                    {t(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </details>
  );
}

function LanguageSwitch() {
  const router = useRouter();
  const other = useLocale() === "km" ? "en" : "km";

  return (
    <button
      type="button"
      lang={other}
      className={`min-h-10 rounded-md px-2 text-sm text-muted hover:text-foreground sm:px-3 ${focus}`}
      onClick={() => {
        saveLocale(other);
        router.refresh();
      }}
    >
      {LOCALES[other]}
    </button>
  );
}
