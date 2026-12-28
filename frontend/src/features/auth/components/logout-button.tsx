"use client";

import { useTranslations } from "next-intl";
import { errorText, secondaryButton } from "@/components/ui/styles";
import { useApiError } from "@/lib/hooks";
import { useLogout } from "../hooks/use-auth";

export function LogoutButton() {
  const t = useTranslations("auth");
  const errorMessage = useApiError();
  const logout = useLogout();
  return (
    <div className="space-y-2">
      <button type="button" className={secondaryButton} disabled={logout.isPending} onClick={() => logout.mutate()}>
        {t("logout")}
      </button>
      <p role="alert" className={errorText}>
        {logout.isError && errorMessage(logout.error)}
      </p>
    </div>
  );
}
