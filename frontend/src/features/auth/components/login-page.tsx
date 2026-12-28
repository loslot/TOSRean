"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { link } from "@/components/ui/styles";
import { AuthCard } from "./auth-card";
import { LoginForm } from "./login-form";

export function LoginPage() {
  const t = useTranslations("auth");
  return (
    <AuthCard
      title={t("login")}
      footer={
        <>
          {t("no_account")}{" "}
          <Link href="/register" className={link}>
            {t("register")}
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
