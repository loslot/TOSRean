"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { link } from "@/components/ui/styles";
import { formatDate } from "@/lib/utils";
import { useMyCertificates } from "../hooks/use-certificates";

/** Nothing is shown until the student has a certificate. */
export function MyCertificates() {
  const t = useTranslations("certificates");
  const locale = useLocale();
  const { data } = useMyCertificates();
  if (!data?.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{t("mine")}</h2>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {data.map((certificate) => (
          <li key={certificate.certificate_code} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3">
            <Link href={`/certificates/${certificate.certificate_code}`} className={link}>
              {certificate.course_title}
            </Link>
            <span className="text-sm text-muted">{formatDate(certificate.issued_at, locale)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
