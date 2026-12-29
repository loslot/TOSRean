"use client";

import { useLocale, useTranslations } from "next-intl";
import { muted, primaryButton } from "@/components/ui/styles";
import { loginUrl } from "../api";

/** Asks for the age, then Keycloak asks for the name, the email and the password. */
export function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  return (
    <form action={loginUrl} method="get" className="space-y-4">
      <input type="hidden" name="register" value="1" />
      <input type="hidden" name="locale" value={locale} />
      <p className={muted}>{t("register_help")}</p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="is_adult_confirmed" value="1" required className="mt-1 size-4 shrink-0 accent-brand" />
        {t("adult")}
      </label>
      <p className={muted}>{t("privacy")}</p>
      <button className={primaryButton}>{t("register")}</button>
    </form>
  );
}
