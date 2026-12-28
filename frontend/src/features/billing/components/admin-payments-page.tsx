"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty, Pager, QueryView, SampleNotice, Tabs } from "@/components/ui/states";
import { areaPage, card, dangerButton, muted, primaryButton, title } from "@/components/ui/styles";
import { formatDate, formatRiel } from "@/lib/utils";
import { isSample } from "../api";
import { useAdminPayments, useReviewPayment } from "../hooks/use-billing";
import { PAYMENT_STATUSES } from "../schemas";
import type { Payment, PaymentStatus as Status } from "../types";
import { PaymentStatus } from "./payment-status";

export function AdminPaymentsPage() {
  const t = useTranslations("billing");
  const [filter, setFilter] = useState<{ status: Status; page: number }>({ status: "PENDING", page: 1 });
  const payments = useAdminPayments(filter.status, filter.page);

  return (
    <main className={areaPage}>
      <SampleNotice show={isSample} />
      <div className="space-y-1">
        <h1 className={title}>{t("payments")}</h1>
        <p className={muted}>{t("payments_help")}</p>
      </div>
      <Tabs
        label={t("filter")}
        value={filter.status}
        options={PAYMENT_STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
        onChange={(status) => setFilter({ status, page: 1 })}
      />
      <QueryView query={payments}>
        {({ data, meta }) => (
          <>
            {data.length === 0 && <Empty>{t("no_payments")}</Empty>}
            <ul className="space-y-3">
              {data.map((payment) => (
                <PaymentRow key={payment.id} payment={payment} />
              ))}
            </ul>
            <Pager meta={meta} onPage={(page) => setFilter((old) => ({ ...old, page }))} />
          </>
        )}
      </QueryView>
    </main>
  );
}

function PaymentRow({ payment }: { payment: Payment }) {
  const t = useTranslations("billing");
  const locale = useLocale();
  const review = useReviewPayment(payment.id);
  const summary = (
    <p>
      {formatRiel(payment.amount_khr)} · <span className="font-mono">{payment.bank_reference}</span>
    </p>
  );

  return (
    <li className={`${card} flex flex-wrap items-center gap-4`}>
      <div className="min-w-60 flex-1 space-y-1">
        <p className="font-semibold">{payment.user?.full_name}</p>
        <p className={muted}>{payment.user?.email}</p>
        <p className="text-sm">
          {payment.plan.name} · {formatDate(payment.created_at, locale)}
        </p>
      </div>
      <div className="min-w-40">
        <p className="text-lg font-semibold tabular-nums">{formatRiel(payment.amount_khr)}</p>
        <p className="font-mono text-sm text-muted">{payment.bank_reference}</p>
      </div>
      {payment.status === "PENDING" ? (
        <div className="flex gap-2">
          <ConfirmButton
            label={t("confirm")}
            title={t("confirm_title")}
            className={primaryButton}
            onConfirm={() => review.mutateAsync("confirm")}
          >
            <p className="mb-2">{t("confirm_help")}</p>
            {summary}
          </ConfirmButton>
          <ConfirmButton
            label={t("reject")}
            title={t("reject_title")}
            danger
            className={dangerButton}
            onConfirm={() => review.mutateAsync("reject")}
          >
            {summary}
          </ConfirmButton>
        </div>
      ) : (
        <PaymentStatus status={payment.status} />
      )}
    </li>
  );
}
