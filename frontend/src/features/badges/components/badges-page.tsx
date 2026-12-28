"use client";

import { useTranslations } from "next-intl";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { muted, page, title } from "@/components/ui/styles";
import { isSample } from "../api";
import { useBadges } from "../hooks/use-badges";
import { BadgeCard } from "./badge-card";

export function BadgesPage() {
  const t = useTranslations("badges");
  const badges = useBadges();
  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <h1 className={title}>{t("badges")}</h1>
      <QueryView query={badges}>
        {(data) => (
          <>
            <p className={muted}>{t("count", { earned: data.filter((badge) => badge.earned_at).length, total: data.length })}</p>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.map((badge) => (
                <BadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          </>
        )}
      </QueryView>
    </main>
  );
}
