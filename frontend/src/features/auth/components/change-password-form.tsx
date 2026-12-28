"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { changePassword } from "../api";
import { changePasswordSchema } from "../schemas";

export function ChangePasswordForm() {
  const t = useTranslations("auth");
  const form = useZodForm(changePasswordSchema, { current_password: "", password: "", password_confirmation: "" });

  return (
    <Form
      form={form}
      submitLabel={t("change_password")}
      doneMessage={t("password_changed")}
      onSave={async (values) => {
        await changePassword(values);
        form.reset();
      }}
    >
      <Field form={form} name="current_password" type="password" autoComplete="current-password" label={t("current_password")} />
      <Field form={form} name="password" type="password" autoComplete="new-password" label={t("new_password")} hint={t("password_help")} />
      <Field form={form} name="password_confirmation" type="password" autoComplete="new-password" label={t("password_again")} />
    </Form>
  );
}
