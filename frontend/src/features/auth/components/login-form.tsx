"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { muted, primaryButton } from "@/components/ui/styles";
import { loginUrl } from "../api";

/**
 * Opens Keycloak at once: the email and the password are typed there, never here.
 * After a refusal (?error=) it waits for a click, so the user can read why. Needs a Suspense around it.
 */
export function LoginForm() {
  const t = useTranslations("auth");
  const url = `${loginUrl}?locale=${useLocale()}`;
  const hasError = useSearchParams().has("error");

  useEffect(() => {
    // Replace, so the back button does not return here and open Keycloak again.
    if (!hasError) window.location.replace(url);
  }, [hasError, url]);

  if (!hasError) {
    return (
      <p role="status" className={muted}>
        {t("opening")}
      </p>
    );
  }
  return (
    <a href={url} className={primaryButton}>
      {t("login")}
    </a>
  );
}
