"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { link } from "@/components/ui/styles";
import { AuthCard } from "./auth-card";
import { RegisterForm } from "./register-form";

export function RegisterPage() {
  const t = useTranslations("auth");
  return (
    <AuthCard
      title={t("register")}
      footer={
        <>
          {t("have_account")}{" "}
          <Link href="/login" className={link}>
            {t("login")}
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
