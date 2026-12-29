"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { errorText } from "@/components/ui/styles";

/** Why the backend sent the browser back, from ?error=. Needs a Suspense around it. */
export function AuthError() {
  const t = useTranslations("auth.errors");
  const error = useSearchParams().get("error");
  if (!error) return null;
  return (
    <p role="alert" className={errorText}>
      {t.has(error) ? t(error) : t("failed")}
    </p>
  );
}
