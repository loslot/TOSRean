"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { muted, secondaryButton } from "@/components/ui/styles";
import { changePasswordUrl } from "../api";

export function ChangePasswordForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  return (
    <div className="space-y-4">
      <p className={muted}>{t("change_password_help")}</p>
      <a href={`${changePasswordUrl}?locale=${locale}`} className={secondaryButton}>
        {t("change_password")}
      </a>
      <Suspense>
        <Changed />
      </Suspense>
    </div>
  );
}

function Changed() {
  const t = useTranslations("auth");
  if (useSearchParams().get("password") !== "changed") return null;
  return (
    <p role="status" className="text-sm text-success">
      {t("password_changed")}
    </p>
  );
}
