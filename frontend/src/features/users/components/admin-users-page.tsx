"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Empty, Pager, QueryView } from "@/components/ui/states";
import { areaPage, input, muted, secondaryButton, title } from "@/components/ui/styles";
import { useUsers } from "../hooks/use-users";
import type { UserFilters, UserRole, UserStatus } from "../types";
import { UserTable } from "./user-table";

const ROLES: UserRole[] = ["STUDENT", "INSTRUCTOR", "ADMIN"];
const STATUSES: UserStatus[] = ["ACTIVE", "BLOCKED"];

export function AdminUsersPage() {
  const t = useTranslations("users");
  const [filters, setFilters] = useState<UserFilters>({ role: "", status: "", q: "", page: 1 });
  const users = useUsers(filters);
  const filter = (change: Partial<UserFilters>) => setFilters((old) => ({ ...old, page: 1, ...change }));

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    filter({ q: String(new FormData(event.currentTarget).get("q")).trim() });
  }

  return (
    <main className={areaPage}>
      <div className="space-y-1">
        <h1 className={title}>{t("users")}</h1>
        <p className={`${muted} max-w-prose`}>{t("add_staff_help")}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <form onSubmit={search} role="search" className="flex min-w-60 flex-1 gap-2">
          <input name="q" type="search" maxLength={200} aria-label={t("search")} placeholder={t("search")} className={input} />
          <button className={`${secondaryButton} shrink-0`}>{t("search_button")}</button>
        </form>
        <select
          aria-label={t("role_label")}
          className={`${input} sm:w-auto`}
          value={filters.role}
          onChange={(event) => filter({ role: event.target.value as UserFilters["role"] })}
        >
          <option value="">{t("all_roles")}</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`role.${role}`)}
            </option>
          ))}
        </select>
        <select
          aria-label={t("status_label")}
          className={`${input} sm:w-auto`}
          value={filters.status}
          onChange={(event) => filter({ status: event.target.value as UserFilters["status"] })}
        >
          <option value="">{t("all_statuses")}</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {t(`status.${status}`)}
            </option>
          ))}
        </select>
      </div>
      <QueryView query={users}>
        {({ data, meta }) => (
          <>
            {data.length === 0 ? <Empty>{t("no_users")}</Empty> : <UserTable users={data} />}
            <Pager meta={meta} onPage={(page) => filter({ page })} />
          </>
        )}
      </QueryView>
    </main>
  );
}
