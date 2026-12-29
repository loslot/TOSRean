"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { focus, secondaryButton } from "@/components/ui/styles";
import { loginUrl } from "../api";
import { useLogout, useSession } from "../hooks/use-auth";

/** The header shows "Log in" to guests, and the name and "Log out" to users. */
export function AccountButton() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const session = useSession();
  const logout = useLogout();

  if (!session.data) {
    return (
      // Hidden while loading, so users do not see "Log in" for a moment.
      <a href={`${loginUrl}?locale=${locale}`} className={`${secondaryButton} ${session.isPending ? "invisible" : ""}`}>
        {t("login")}
      </a>
    );
  }
  return (
    <>
      <Link href="/profile" className={`max-w-40 truncate rounded-md px-2 py-2 text-sm font-medium hover:text-brand ${focus}`}>
        {session.data.full_name}
      </Link>
      <button type="button" className={secondaryButton} disabled={logout.isPending} onClick={() => logout.mutate()}>
        {t("logout")}
      </button>
    </>
  );
}
