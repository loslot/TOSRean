"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { card, muted, secondaryButton } from "@/components/ui/styles";
import { formatRiel } from "@/lib/utils";
import { useSendPayment } from "../hooks/use-billing";
import { paymentSchema } from "../schemas";
import type { Payment, Plan } from "../types";
import { Icon } from "./icons";

/** The KHQR code of the business account, for example /khqr.png in the public folder. */
const KHQR_IMAGE = process.env.NEXT_PUBLIC_KHQR_IMAGE;

type Props = { plan: Plan; canPay: boolean; onSent: (payment: Payment) => void };

export function KhqrPaymentForm({ plan, canPay, onSent }: Props) {
  const t = useTranslations("billing");
  const send = useSendPayment();
  const form = useZodForm(paymentSchema, { bank_reference: "" });
  const steps = [t("step_open"), t("step_scan", { amount: formatRiel(plan.price_khr) }), t("step_number"), t("step_wait")];

  return (
    <section className={`${card} space-y-5`}>
      <div className="border-b border-line pb-4 text-center">
        <p className={muted}>
          {plan.name} · {t("day_count", { count: plan.duration_days ?? 0 })}
        </p>
        <p className="text-3xl font-bold tabular-nums">{formatRiel(plan.price_khr)}</p>
      </div>
      {KHQR_IMAGE ? (
        <div className="space-y-3 text-center">
          {/* Always on white: bank apps cannot scan a code on a dark background. */}
          <Image src={KHQR_IMAGE} alt={t("khqr_alt")} width={240} height={240} unoptimized className="mx-auto h-auto w-60 rounded-lg bg-white p-3" />
          <a href={KHQR_IMAGE} download className={secondaryButton}>
            <Icon name="download" />
            {t("save_qr")}
          </a>
        </div>
      ) : (
        <div className="mx-auto flex aspect-square w-56 flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-line p-4 text-center text-sm text-muted">
          <Icon name="qr" className="size-12" />
          {t("no_khqr")}
        </div>
      )}
      <ol className="space-y-3 border-y border-line py-4 text-sm">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3">
            <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
              {index + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      {canPay && (
        <Form form={form} submitLabel={t("send")} onSave={async (values) => onSent(await send.mutateAsync({ plan_id: plan.id, ...values }))}>
          <Field form={form} name="bank_reference" autoComplete="off" label={t("reference")} hint={`${t("reference_help")} ${t("once")}`} />
        </Form>
      )}
    </section>
  );
}
