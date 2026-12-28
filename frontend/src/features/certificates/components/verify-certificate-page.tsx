"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { SampleNotice } from "@/components/ui/states";
import { card, title } from "@/components/ui/styles";
import { isSample } from "../api";
import { codeSchema } from "../schemas";

export function VerifyCertificatePage() {
  const t = useTranslations("certificates");
  const router = useRouter();
  const form = useZodForm(codeSchema, { code: "" });

  return (
    <main className="mx-auto w-full max-w-md space-y-4 px-4 py-10">
      <SampleNotice show={isSample} />
      <div className={`${card} space-y-5 p-6`}>
        <div className="space-y-1">
          <h1 className={title}>{t("verify")}</h1>
          <p className="text-muted">{t("verify_help")}</p>
        </div>
        <Form form={form} submitLabel={t("check")} onSave={async ({ code }) => router.push(`/certificates/${code}`)}>
          <Field form={form} name="code" autoComplete="off" label={t("code")} hint={isSample ? t("sample_code") : undefined} />
        </Form>
      </div>
    </main>
  );
}
