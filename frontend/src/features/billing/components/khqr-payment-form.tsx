"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { muted } from "@/components/ui/styles";
import { formatRiel } from "@/lib/utils";
import { useSendPayment } from "../hooks/use-billing";
import { paymentSchema } from "../schemas";
import type { Plan } from "../types";

export function KhqrPaymentForm({ plan }: { plan: Plan }) {
  const t = useTranslations("billing");
  const send = useSendPayment();
  const form = useZodForm(paymentSchema, { bank_reference: "" });

  return (
    <div className="space-y-5">
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>{t("step_scan", { amount: formatRiel(plan.price_khr) })}</li>
        <li>{t("step_number")}</li>
        <li>{t("step_wait")}</li>
      </ol>
      {/* TODO: show the KHQR image of the business account here. */}
      <div className="mx-auto flex aspect-square w-48 items-center justify-center rounded-md border-2 border-dashed border-line p-4 text-center text-sm text-muted">
        {t("no_khqr")}
      </div>
      <Form
        form={form}
        submitLabel={t("send")}
        doneMessage={t("sent")}
        onSave={(values) => send.mutateAsync({ plan_id: plan.id, ...values })}
      >
        <Field form={form} name="bank_reference" autoComplete="off" label={t("reference")} hint={t("reference_help")} />
      </Form>
      <p className={muted}>{t("once")}</p>
    </div>
  );
}
