"use client";

import { useTranslations } from "next-intl";
import { badge, tones } from "@/components/ui/styles";
import { requiresPlus, type CourseLevel } from "@/features/courses";

export function AccessBadge({ level }: { level: CourseLevel }) {
  const t = useTranslations("catalog.access");
  const isPlus = requiresPlus(level);
  return <span className={`${badge} ${isPlus ? tones.warning : tones.success}`}>{isPlus ? t("plus") : t("free")}</span>;
}
