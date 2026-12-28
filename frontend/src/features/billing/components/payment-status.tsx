import { useTranslations } from "next-intl";
import { badge, tones } from "@/components/ui/styles";
import type { PaymentStatus as Status } from "../types";

const TONES = { PENDING: tones.warning, CONFIRMED: tones.success, REJECTED: tones.danger };

export function PaymentStatus({ status }: { status: Status }) {
  const t = useTranslations("billing.status");
  return <span className={`${badge} ${TONES[status]}`}>{t(status)}</span>;
}
