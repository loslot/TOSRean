"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty, Pager, QueryView, Tabs } from "@/components/ui/states";
import { areaPage, dangerButton, enter, muted, primaryButton, title } from "@/components/ui/styles";
import { formatDate, formatRiel } from "@/lib/utils";
import { useAdminPayments, useReviewPayment } from "../hooks/use-billing";
import { PAYMENT_STATUSES } from "../schemas";
import type { Payment, PaymentStatus as Status } from "../types";
import { PaymentStatus } from "./payment-status";

/** Rows with columns on wide screens, cards on phones. */
const row = "grid gap-x-4 gap-y-2 px-5 lg:grid-cols-[1.7fr_1fr_0.8fr_1.2fr_0.9fr_11rem] lg:items-center";

export function AdminPaymentsPage() {
  const t = useTranslations("billing");
  const [filter, setFilter] = useState<{ status: Status; page: number }>({ status: "PENDING", page: 1 });
  const payments = useAdminPayments(filter.status, filter.page);
  const waiting = useAdminPayments("PENDING", 1).data?.meta.total;

  return (
    <main className={areaPage}>
      <div className="space-y-1">
        <h1 className={title}>{t("payments")}</h1>
        <p className={muted}>{t("payments_help")}</p>
      </div>
      <Tabs
        label={t("filter")}
        value={filter.status}
        options={PAYMENT_STATUSES.map((value) => ({
          value,
          label: value === "PENDING" && waiting ? `${t("status.PENDING")} (${waiting})` : t(`status.${value}`),
        }))}
        onChange={(status) => setFilter({ status, page: 1 })}
      />
      <QueryView query={payments}>
        {({ data, meta }) => (
          <div key={`${filter.status}-${filter.page}`} className={`${enter} space-y-6`}>
            {data.length === 0 && <Empty>{t("no_payments")}</Empty>}
            {data.length > 0 && (
              <div className="overflow-hidden rounded-lg border border-line bg-surface text-sm">
                <div aria-hidden className={`${row} max-lg:hidden border-b border-line bg-background py-3 text-muted`}>
                  <span>{t("student")}</span>
                  <span>{t("plan")}</span>
                  <span>{t("amount")}</span>
                  <span>{t("reference")}</span>
                  <span>{t("date")}</span>
                </div>
                <ul className="divide-y divide-line">
                  {data.map((payment) => (
                    <PaymentRow key={payment.id} payment={payment} />
                  ))}
                </ul>
              </div>
            )}
            <Pager meta={meta} onPage={(page) => setFilter((old) => ({ ...old, page }))} />
          </div>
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
    <li className={`${row} py-4`}>
      <div className="min-w-0">
        <p className="font-semibold break-words">{payment.user?.full_name}</p>
        <p className="break-all text-muted">{payment.user?.email}</p>
      </div>
      <span>{payment.plan.name}</span>
      <span className="font-semibold tabular-nums">{formatRiel(payment.amount_khr)}</span>
      <span className="font-mono break-all text-muted">{payment.bank_reference}</span>
      <span className="text-muted">{formatDate(payment.created_at, locale)}</span>
      {payment.status === "PENDING" ? (
        <div className="flex gap-2 lg:justify-end">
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
        <span className="lg:text-right">
          <PaymentStatus status={payment.status} />
        </span>
      )}
    </li>
  );
}
