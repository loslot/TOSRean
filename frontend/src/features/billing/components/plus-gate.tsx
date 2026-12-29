"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { muted, primaryButton } from "@/components/ui/styles";
import { useSubscription } from "../hooks/use-billing";

/** Shows the children to students with a Plus plan and a link to the plans to others. The API must check this too. */
export function PlusGate({ children }: { children: ReactNode }) {
  const t = useTranslations("billing");
  const subscription = useSubscription();

  if (subscription.isPending) return <div role="status" aria-label={t("checking")} className="h-10 rounded-md bg-background motion-safe:animate-pulse" />;
  // Guests get an error here, so they see the plans too.
  if (subscription.data && subscription.data.plan.code !== "FREE") return children;
  return (
    <div className="space-y-2">
      <Link href="/plans" className={`${primaryButton} w-full`}>
        {t("get_plus")}
      </Link>
      <p className={muted}>{t("plus_needed")}</p>
    </div>
  );
}
