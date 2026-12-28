export const LOCALES = { km: "ខ្មែរ", en: "English" } as const;
export type Locale = keyof typeof LOCALES;

/** i18n/request.ts reads this cookie. Refresh the router after it. */
export function saveLocale(locale: Locale) {
  document.cookie = `locale=${locale}; path=/; max-age=31536000; samesite=lax`;
}
