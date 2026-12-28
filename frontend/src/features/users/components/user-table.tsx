"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { badge, input, muted, secondaryButton, tones } from "@/components/ui/styles";
import { formatDate } from "@/lib/utils";
import { resetPassword } from "../api";
import { useUpdateUser } from "../hooks/use-users";
import { resetPasswordSchema } from "../schemas";
import type { User, UserRole } from "../types";

const ROLES: UserRole[] = ["STUDENT", "INSTRUCTOR", "ADMIN"];

export function UserTable({ users }: { users: User[] }) {
  const t = useTranslations("users");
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
            <UserRow key={user.id} user={user} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UserRow({ user }: { user: User }) {
  const t = useTranslations("users");
  const locale = useLocale();
  const update = useUpdateUser(user.id);
  const [role, setRole] = useState(user.role);
  const [isResetting, setIsResetting] = useState(false);
  const isActive = user.status === "ACTIVE";

  return (
    <tr>
      <td className="px-4 py-3">
        <p className="font-medium">{user.full_name}</p>
        <p className={muted}>{user.email}</p>
      </td>
      <td className="px-4 py-3">{t(`role.${user.role}`)}</td>
      <td className="px-4 py-3">
        <span className={`${badge} ${isActive ? tones.success : tones.danger}`}>{t(`status.${user.status}`)}</span>
      </td>
      <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDate(user.created_at, locale)}</td>
      <td className="px-4 py-3">
        <div className="flex gap-2 *:shrink-0 *:whitespace-nowrap">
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
          <button type="button" className={secondaryButton} onClick={() => setIsResetting(true)}>
            {t("reset_password")}
          </button>
        </div>
        {isResetting && (
          <Dialog title={t("reset_password_title", { name: user.full_name })} onClose={() => setIsResetting(false)}>
            <ResetPasswordForm userId={user.id} />
          </Dialog>
        )}
      </td>
    </tr>
  );
}

function ResetPasswordForm({ userId }: { userId: number }) {
  const t = useTranslations("users");
  const form = useZodForm(resetPasswordSchema, { password: "" });
  return (
    <Form form={form} submitLabel={t("reset_password")} doneMessage={t("saved")} onSave={({ password }) => resetPassword(userId, password)}>
      <Field form={form} name="password" autoComplete="off" label={t("temporary_password")} hint={t("temporary_password_help")} />
    </Form>
  );
}
