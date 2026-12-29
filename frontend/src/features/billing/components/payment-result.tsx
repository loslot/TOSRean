"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { card, enter, primaryButton, secondaryButton, title } from "@/components/ui/styles";
import { formatDate, formatRiel } from "@/lib/utils";
import { usePaymentUpdates, useSubscription } from "../hooks/use-billing";
import type { Payment } from "../types";
import { Icon } from "./icons";
import { PaymentStatus } from "./payment-status";

const LOOKS = {
  PENDING: { icon: "clock", tone: "bg-warning-soft text-warning" },
  CONFIRMED: { icon: "check", tone: "bg-success-soft text-success" },
  REJECTED: { icon: "cross", tone: "bg-danger-soft text-danger" },
} as const;

/** Waits for the admin, then changes by itself to confirmed or rejected. */
export function PaymentResult({ sent, onRetry }: { sent: Payment; onRetry: () => void }) {
  const t = useTranslations("billing");
  const payment = usePaymentUpdates(sent);
  const { icon, tone } = LOOKS[payment.status];

  return (
    <section key={payment.status} className={`${enter} ${card} mx-auto max-w-lg space-y-5 text-center`}>
      <span className={`mx-auto flex size-14 items-center justify-center rounded-full ${tone}`}>
        <Icon name={icon} className="size-7" />
      </span>
      <div role="status" className="space-y-1">
        <h1 className={title}>{t(`result.${payment.status}.title`)}</h1>
        <p className="text-sm text-muted">{t(`result.${payment.status}.help`)}</p>
        {payment.status === "CONFIRMED" && <PlanEnd />}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 rounded-md border border-line bg-background p-4 text-left text-sm [&>dd]:text-right">
        <dt className="font-semibold">{t("receipt")}</dt>
        <dd>
          <PaymentStatus status={payment.status} />
        </dd>
        <dt className="text-muted">{t("reference")}</dt>
        <dd className="font-mono break-all">{payment.bank_reference}</dd>
        <dt className="text-muted">{t("plan")}</dt>
        <dd>{payment.plan.name}</dd>
        <dt className="text-muted">{t("amount")}</dt>
        <dd className="font-semibold tabular-nums">{formatRiel(payment.amount_khr)}</dd>
      </dl>
      <div className="flex flex-wrap justify-center gap-3">
        {payment.status === "CONFIRMED" && (
          <Link href="/courses" className={primaryButton}>
            {t("start_learning")}
          </Link>
        )}
        {payment.status === "REJECTED" && (
          <button type="button" className={primaryButton} onClick={onRetry}>
            {t("try_again")}
          </button>
        )}
        <Link href="/plans" className={secondaryButton}>
          {t("view_plan")}
        </Link>
      </div>
    </section>
  );
}

function PlanEnd() {
  const t = useTranslations("billing");
  const locale = useLocale();
  const { data, isFetching } = useSubscription();
  // The plan that was loaded before the payment is old.
  if (isFetching || !data?.ends_at) return null;
  return <p className="text-sm font-semibold">{t("ends", { date: formatDate(data.ends_at, locale) })}</p>;
}
