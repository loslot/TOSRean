"use client";

import { useLocale, useTranslations } from "next-intl";
import { Dialog } from "@/components/ui/dialog";
import { muted, primaryButton } from "@/components/ui/styles";
import type { Badge } from "../types";
import { BadgeMedal } from "./badge-card";

/** Show it when an answer of the server contains a new badge. */
export function BadgeEarnedDialog({ badge, onClose }: { badge: Badge; onClose: () => void }) {
  const t = useTranslations("badges");
  const isKhmer = useLocale() === "km";
  return (
    <Dialog title={t("new_badge")} onClose={onClose}>
      <div className="flex flex-col items-center gap-3 text-center">
        <BadgeMedal badge={badge} />
        <p className="text-lg font-semibold">{isKhmer ? badge.name_km : badge.name_en}</p>
        <p className={muted}>{isKhmer ? badge.description_km : badge.description_en}</p>
        <button type="button" className={primaryButton} onClick={onClose}>
          {t("close")}
        </button>
      </div>
    </Dialog>
  );
}
