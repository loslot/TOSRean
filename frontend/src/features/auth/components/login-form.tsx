"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { useLogin } from "../hooks/use-auth";
import { loginSchema } from "../schemas";

export function LoginForm() {
  const t = useTranslations("auth");
  const login = useLogin();
  const form = useZodForm(loginSchema, { email: "", password: "" });

  return (
    <Form form={form} submitLabel={t("login")} onSave={login.mutateAsync}>
      <Field form={form} name="email" type="email" autoComplete="email" label={t("email")} />
      <Field form={form} name="password" type="password" autoComplete="current-password" label={t("password")} hint={t("forgot")} />
    </Form>
  );
}
