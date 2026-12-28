"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { muted, page, secondaryButton, title } from "@/components/ui/styles";
import { formatDate, formatRiel } from "@/lib/utils";
import { isSample } from "../api";
import { usePayments, usePlans, useSubscription } from "../hooks/use-billing";
import type { Plan } from "../types";
import { KhqrPaymentForm } from "./khqr-payment-form";
import { PaymentStatus } from "./payment-status";
import { PlanCard } from "./plan-card";

export function PlansPage() {
  const t = useTranslations("billing");
  const locale = useLocale();
  const plans = usePlans();
  // Guests have no subscription and no payments, so those errors are not shown.
  const subscription = useSubscription();
  const payments = usePayments();
  const [chosen, setChosen] = useState<Plan | null>(null);

  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <div className="max-w-prose space-y-2">
        <h1 className={title}>{t("plans")}</h1>
        <p className="text-muted">{t("plans_help")}</p>
      </div>
      <QueryView query={plans}>
        {(data) => (
          <div className="grid gap-4 md:grid-cols-3">
            {data.map((plan) => (
              <PlanCard key={plan.id} plan={plan} isCurrent={subscription.data?.plan.id === plan.id} onChoose={() => setChosen(plan)} />
            ))}
          </div>
        )}
      </QueryView>
      {subscription.data?.ends_at && <p className={muted}>{t("ends", { date: formatDate(subscription.data.ends_at, locale) })}</p>}
      {!!payments.data?.length && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("my_payments")}</h2>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {payments.data.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 text-sm">
                <span className="min-w-32 font-medium">{payment.plan.name}</span>
                <span className="tabular-nums">{formatRiel(payment.amount_khr)}</span>
                <span className="font-mono text-muted">{payment.bank_reference}</span>
                <span className="text-muted">{formatDate(payment.created_at, locale)}</span>
                <span className="ml-auto">
                  <PaymentStatus status={payment.status} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {chosen && (
        <Dialog title={t("pay_title", { plan: chosen.name })} onClose={() => setChosen(null)}>
          <KhqrPaymentForm plan={chosen} />
          <div className="mt-4 flex justify-end">
            <button type="button" className={secondaryButton} onClick={() => setChosen(null)}>
              {t("close")}
            </button>
          </div>
        </Dialog>
      )}
    </main>
  );
}
