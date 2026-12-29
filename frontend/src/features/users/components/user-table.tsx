"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { badge, input, link, muted, tones } from "@/components/ui/styles";
import { formatDate } from "@/lib/utils";
import { useMe, useUpdateUser } from "../hooks/use-users";
import type { User, UserRole } from "../types";

const ROLES: UserRole[] = ["STUDENT", "INSTRUCTOR", "ADMIN"];

export function UserTable({ users }: { users: User[] }) {
  const t = useTranslations("users");
  const me = useMe();
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-2xl text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            <th className="px-4 py-3 font-medium">{t("full_name")}</th>
            <th className="px-4 py-3 font-medium">{t("role_label")}</th>
            <th className="px-4 py-3 font-medium">{t("status_label")}</th>
            <th className="px-4 py-3 font-medium">{t("joined")}</th>
            <th className="px-4 py-3 font-medium">{t("actions")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <UserRow key={user.id} user={user} myId={me.data?.id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** `myId` is undefined while it loads. The buttons wait for it, so admins never see them on their own account. */
function UserRow({ user, myId }: { user: User; myId: number | undefined }) {
  const t = useTranslations("users");
  const locale = useLocale();
  const update = useUpdateUser(user.id);
  const [role, setRole] = useState(user.role);
  const isActive = user.status === "ACTIVE";
  const isMe = user.id === myId;

  return (
    <tr>
      <td className="px-4 py-3">
        <p className="font-medium">
          {user.full_name} {isMe && <span className={`${badge} ${tones.brand}`}>{t("you")}</span>}
        </p>
        <p className={muted}>{user.email}</p>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">{t(`role.${user.role}`)}</td>
      <td className="px-4 py-3">
        <span className={`${badge} ${isActive ? tones.success : tones.danger}`}>{t(`status.${user.status}`)}</span>
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDate(user.created_at, locale)}</td>
      <td className="px-4 py-3">
        {isMe ? (
          // The server refuses this too: an admin could lock everybody out.
          <Link href="/profile" className={link}>
            {t("own_account")}
          </Link>
        ) : (
          <div className={`flex gap-2 *:shrink-0 *:whitespace-nowrap ${myId === undefined ? "invisible" : ""}`}>
            <ConfirmButton
              label={isActive ? t("block") : t("unblock")}
              title={t(isActive ? "block_title" : "unblock_title", { name: user.full_name })}
              danger={isActive}
              onConfirm={() => update.mutateAsync({ status: isActive ? "BLOCKED" : "ACTIVE" })}
            />
            <ConfirmButton
              label={t("change_role")}
              title={t("change_role_title", { name: user.full_name })}
              onConfirm={() => update.mutateAsync({ role })}
            >
              <select aria-label={t("role_label")} className={input} value={role} onChange={(event) => setRole(event.target.value as UserRole)}>
                {ROLES.map((value) => (
                  <option key={value} value={value}>
                    {t(`role.${value}`)}
                  </option>
                ))}
              </select>
            </ConfirmButton>
          </div>
        )}
      </td>
    </tr>
  );
}
