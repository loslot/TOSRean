"use client";

import { useLocale, useTranslations } from "next-intl";
import { formatDate } from "@/lib/utils";
import { isSample } from "../api";
import type { Certificate } from "../types";

export function CertificateView({ certificate }: { certificate: Certificate }) {
  const t = useTranslations("certificates");
  const locale = useLocale();
  return (
    <article className="krama rounded-lg p-4 [print-color-adjust:exact] sm:p-6">
      <div className="space-y-6 rounded-md bg-surface px-6 py-12 text-center sm:px-12">
        <p className="text-lg font-bold">
          TOS<span className="text-brand">Rean</span>
        </p>
        <div className="space-y-2">
          <p className="text-muted">{t("given_to")}</p>
          <p className="text-3xl font-bold break-words sm:text-4xl">{certificate.student_name}</p>
        </div>
        <div className="space-y-2">
          <p className="text-muted">{t("for_course")}</p>
          <p className="text-xl font-semibold break-words">{certificate.course_title}</p>
        </div>
        <dl className="grid gap-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">{t("instructor")}</dt>
            <dd className="font-medium">{certificate.instructor_name}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("date")}</dt>
            <dd className="font-medium">{formatDate(certificate.issued_at, locale)}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("code")}</dt>
            <dd className="font-mono font-medium">{certificate.certificate_code}</dd>
          </div>
        </dl>
        {/* Stays visible in print, unlike the notice above the page. */}
        {isSample && <p className="text-sm font-semibold text-danger">{t("sample")}</p>}
      </div>
    </article>
  );
}
