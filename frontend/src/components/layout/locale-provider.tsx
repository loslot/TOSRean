import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import type { ReactNode } from "react";

/** Reads the language cookie, so it must stay inside <Suspense>. */
export async function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <NextIntlClientProvider>
      <div lang={locale} className="flex flex-1 flex-col">
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
