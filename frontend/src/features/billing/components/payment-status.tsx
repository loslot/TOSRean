import { useTranslations } from "next-intl";
import { tones } from "@/components/ui/styles";
import type { PaymentStatus as Status } from "../types";
import { Icon } from "./icons";

const STYLES = {
  PENDING: { tone: tones.warning, icon: "clock" },
  CONFIRMED: { tone: tones.success, icon: "check" },
  REJECTED: { tone: tones.danger, icon: "cross" },
} as const;

export function PaymentStatus({ status }: { status: Status }) {
  const t = useTranslations("billing.status");
  const { tone, icon } = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>
      <Icon name={icon} className="size-3.5" />
      {t(status)}
    </span>
  );
}
