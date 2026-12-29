"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, QueryView } from "@/components/ui/states";
import { badge, card, enter, link, page, primaryButton, title, tones } from "@/components/ui/styles";
import { useSession } from "@/features/auth";
import { formatRiel } from "@/lib/utils";
import { usePlans } from "../hooks/use-billing";
import type { Payment, Plan } from "../types";
import { Icon } from "./icons";
import { KhqrPaymentForm } from "./khqr-payment-form";
import { PaymentResult } from "./payment-result";

export function CheckoutPage({ planId }: { planId: number }) {
  const t = useTranslations("billing");
  const plans = usePlans();
  return (
    <main className={page}>
      <QueryView query={plans}>
        {(data) => {
          const plan = data.find((item) => item.id === planId && item.price_khr > 0);
          if (plan) return <Checkout plan={plan} />;
          return (
            <Empty>
              <p className="mb-4">{t("no_plan")}</p>
              <Link href="/plans" className={primaryButton}>
                {t("back_to_plans")}
              </Link>
            </Empty>
          );
        }}
      </QueryView>
    </main>
  );
}

function Checkout({ plan }: { plan: Plan }) {
  const t = useTranslations("billing");
  const session = useSession();
  const [isPaying, setIsPaying] = useState(false);
  const [payment, setPayment] = useState<Payment | null>(null);

  if (payment) return <PaymentResult sent={payment} onRetry={() => setPayment(null)} />;

  const isStudent = session.data?.role === "STUDENT";
  const notice = session.data !== undefined && !isStudent && (
    <p role="note" className="rounded-md bg-warning-soft px-4 py-3 text-sm text-warning">
      {session.data ? (
        t("students_only")
      ) : (
        <>
          {t("login_first")}{" "}
          <Link href="/login" className="font-semibold underline">
            {t("login")}
          </Link>
        </>
      )}
    </p>
  );

  if (isPaying) {
    return (
      <div key="pay" className={`${enter} mx-auto max-w-lg space-y-4`}>
        <button type="button" className={`${link} text-sm`} onClick={() => setIsPaying(false)}>
          ← {t("back_to_checkout")}
        </button>
        <h1 className={title}>{t("pay_khqr")}</h1>
        {notice}
        <KhqrPaymentForm plan={plan} canPay={isStudent} onSent={setPayment} />
      </div>
    );
  }

  return (
    <div key="checkout" className={`${enter} space-y-6`}>
      <div className="space-y-2">
        <Link href="/plans" className={`${link} text-sm`}>
          ← {t("back_to_plans")}
        </Link>
        <h1 className={title}>{t("checkout")}</h1>
      </div>
      {notice}
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <OrderSummary plan={plan} />
        <fieldset className="min-w-0 space-y-3 md:order-first">
          <legend className="mb-3 text-lg font-semibold">{t("choose_method")}</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-brand bg-brand-soft p-5 ring-1 ring-brand">
            <input type="radio" name="method" defaultChecked className="mt-1 size-4 accent-brand" />
            <span className="flex-1">
              <span className="block font-semibold">KHQR</span>
              <span className="block text-sm text-muted">{t("khqr_help")}</span>
            </span>
            <Icon name="qr" className="size-6 text-krama" />
          </label>
          {/* Card numbers may only be typed in the form of a payment service such as ABA PayWay, never in our own form. */}
          <label className="flex items-start gap-3 rounded-lg border border-line bg-surface p-5 text-muted">
            <input type="radio" name="method" disabled className="mt-1 size-4" />
            <span className="flex-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">
                {t("card")}
                <span className={`${badge} ${tones.neutral}`}>{t("soon")}</span>
              </span>
              <span className="block text-sm">Visa, Mastercard, UnionPay, JCB</span>
            </span>
            <Icon name="card" className="size-6" />
          </label>
          <button type="button" className={`${primaryButton} max-md:w-full`} onClick={() => setIsPaying(true)}>
            {t("continue_khqr")} →
          </button>
        </fieldset>
      </div>
    </div>
  );
}

function OrderSummary({ plan }: { plan: Plan }) {
  const t = useTranslations("billing");
  return (
    <section className={card}>
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-4">
        <h2 className="text-lg font-semibold">{t("summary")}</h2>
        <Link href="/plans" className={`${link} text-sm`}>
          {t("change_plan")}
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-y-3 text-sm [&>dd]:text-right">
        <dt className="text-muted">{t("plan")}</dt>
        <dd className="font-semibold">{plan.name}</dd>
        <dt className="text-muted">{t("length")}</dt>
        <dd>{t("day_count", { count: plan.duration_days ?? 0 })}</dd>
        <dt className="flex items-center border-t border-line pt-3 font-semibold">{t("total")}</dt>
        <dd className="border-t border-line pt-3 text-xl font-bold tabular-nums">{formatRiel(plan.price_khr)}</dd>
      </dl>
    </section>
  );
}
