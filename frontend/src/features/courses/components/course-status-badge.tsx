import { useTranslations } from "next-intl";
import type { CourseStatus } from "../types";

const COLORS: Record<CourseStatus, string> = {
  DRAFT: "bg-background text-muted ring-1 ring-inset ring-line",
  PENDING: "bg-warning-soft text-warning",
  PUBLISHED: "bg-success-soft text-success",
  REJECTED: "bg-danger-soft text-danger",
};

export function CourseStatusBadge({ status }: { status: CourseStatus }) {
  const t = useTranslations("courses.status");
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${COLORS[status]}`}>
      {t(status)}
    </span>
  );
}
