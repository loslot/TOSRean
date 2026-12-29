"use client";

import { useLocale, useTranslations } from "next-intl";
import { QueryView } from "@/components/ui/states";
import { enter, muted, page, title } from "@/components/ui/styles";
import { formatDate, formatRiel } from "@/lib/utils";
import { usePayments, usePlans, useSubscription } from "../hooks/use-billing";
import type { Payment } from "../types";
import { PaymentStatus } from "./payment-status";
import { PlanCard } from "./plan-card";

export function PlansPage() {
  const t = useTranslations("billing");
  const locale = useLocale();
  const plans = usePlans();
  // Guests have no subscription and no payments, so those errors are not shown.
  const subscription = useSubscription();
  const payments = usePayments();

  return (
    <main className={page}>
      <div className={`${enter} max-w-prose space-y-2`}>
        <h1 className={title}>{t("plans")}</h1>
        <p className="text-muted">{t("plans_help")}</p>
      </div>
      <QueryView query={plans}>
        {(data) => (
          <div className="grid gap-4 md:grid-cols-3">
            {data.map((plan, index) => (
              <PlanCard key={plan.id} plan={plan} index={index} isCurrent={subscription.data?.plan.id === plan.id} />
            ))}
          </div>
        )}
      </QueryView>
      {subscription.data?.ends_at && <p className={muted}>{t("ends", { date: formatDate(subscription.data.ends_at, locale) })}</p>}
      {!!payments.data?.length && <MyPayments payments={payments.data} />}
    </main>
  );
}

/** Rows with columns on wide screens, cards on phones. */
const row = "grid grid-cols-2 items-center gap-x-4 gap-y-1 px-5 md:grid-cols-[1.3fr_1fr_1.6fr_1fr_1fr]";

function MyPayments({ payments }: { payments: Payment[] }) {
  const t = useTranslations("billing");
  const locale = useLocale();
  return (
    <section className={`${enter} space-y-3 delay-300`}>
      <h2 className="text-lg font-semibold">{t("my_payments")}</h2>
      <div className="overflow-hidden rounded-lg border border-line bg-surface text-sm">
        <div aria-hidden className={`${row} max-md:hidden border-b border-line bg-background py-3 text-muted`}>
          <span>{t("plan")}</span>
          <span>{t("amount")}</span>
          <span>{t("reference")}</span>
          <span>{t("date")}</span>
          <span>{t("filter")}</span>
        </div>
        <ul className="divide-y divide-line">
          {payments.map((payment) => (
            <li key={payment.id} className={`${row} py-4`}>
              <span className="font-medium">{payment.plan.name}</span>
              <span className="tabular-nums max-md:row-start-2">{formatRiel(payment.amount_khr)}</span>
              <span className="font-mono break-all text-muted max-md:col-span-2 max-md:row-start-3">{payment.bank_reference}</span>
              <span className="text-muted max-md:row-start-2 max-md:text-right">{formatDate(payment.created_at, locale)}</span>
              <span className="max-md:col-start-2 max-md:row-start-1 max-md:text-right">
                <PaymentStatus status={payment.status} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
