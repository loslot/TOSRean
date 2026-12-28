"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Empty, QueryView, SampleNotice } from "@/components/ui/states";
import { link, secondaryButton, title } from "@/components/ui/styles";
import { ApiError } from "@/lib/api-client";
import { isSample } from "../api";
import { useCertificate } from "../hooks/use-certificates";
import { CertificateView } from "./certificate-view";

export function CertificatePage({ code }: { code: string }) {
  const t = useTranslations("certificates");
  const certificate = useCertificate(code);
  const isUnknown = certificate.error instanceof ApiError && certificate.error.status === 404;

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <SampleNotice show={isSample} />
      {isUnknown ? (
        <Empty>
          <h1 className={title}>{t("not_found")}</h1>
          <p className="my-4 text-muted">{t("not_found_help", { code })}</p>
          <Link href="/verify" className={link}>
            {t("check_another")}
          </Link>
        </Empty>
      ) : (
        <QueryView query={certificate}>
          {(data) => (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <h1 className={title}>{t("certificate")}</h1>
                <button type="button" className={secondaryButton} onClick={() => window.print()}>
                  {t("print")}
                </button>
              </div>
              <CertificateView certificate={data} />
            </>
          )}
        </QueryView>
      )}
    </main>
  );
}
