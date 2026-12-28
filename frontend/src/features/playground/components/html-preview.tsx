"use client";

import { useTranslations } from "next-intl";

/** An empty sandbox turns scripts, forms and links to the page off. */
export function HtmlPreview({ code }: { code: string }) {
  const t = useTranslations("playground");
  return (
    <section>
      <h3 className="mb-1 text-sm font-medium">{t("preview")}</h3>
      <iframe sandbox="" srcDoc={code} title={t("preview")} className="h-56 w-full rounded-md border border-line bg-white" />
    </section>
  );
}
