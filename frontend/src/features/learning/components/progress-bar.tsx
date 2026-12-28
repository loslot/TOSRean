"use client";

import { useTranslations } from "next-intl";
import { muted } from "@/components/ui/styles";

export function ProgressBar({ percent }: { percent: number }) {
  const t = useTranslations("learning");
  return (
    <div className="space-y-1">
      <div
        role="progressbar"
        aria-label={t("progress")}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-line"
      >
        <div className={`h-full ${percent >= 100 ? "bg-success" : "bg-brand"}`} style={{ width: `${percent}%` }} />
      </div>
      <p className={muted}>{t("percent", { percent })}</p>
    </div>
  );
}
