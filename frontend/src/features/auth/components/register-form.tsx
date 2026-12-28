"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { muted } from "@/components/ui/styles";
import { useRegister } from "../hooks/use-auth";
import { registerSchema } from "../schemas";

export function RegisterForm() {
  const t = useTranslations("auth");
  const register = useRegister();
  const form = useZodForm(registerSchema, {
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    password_confirmation: "",
    is_adult_confirmed: false,
  });

  return (
    <Form form={form} submitLabel={t("register")} onSave={register.mutateAsync}>
      <Field form={form} name="full_name" autoComplete="name" label={t("full_name")} hint={t("full_name_help")} />
      <Field form={form} name="email" type="email" autoComplete="email" label={t("email")} />
      <Field form={form} name="phone_number" type="tel" autoComplete="tel" label={t("phone")} />
      <Field form={form} name="password" type="password" autoComplete="new-password" label={t("password")} hint={t("password_help")} />
      <Field form={form} name="password_confirmation" type="password" autoComplete="new-password" label={t("password_again")} />
      <Field form={form} name="is_adult_confirmed" type="checkbox" label={t("adult")} />
      <p className={muted}>{t("privacy")}</p>
    </Form>
  );
}
