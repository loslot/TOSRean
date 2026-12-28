/** Dates are shown in Phnom Penh time. */
export function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Asia/Phnom_Penh" }).format(new Date(value));
}

/** 12000 becomes "12,000 ៛". */
export function formatRiel(amount: number) {
  return `${new Intl.NumberFormat("en").format(amount)} ៛`;
}

/** The video ID of a YouTube link, or null. */
export function youtubeId(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const id =
    host === "youtu.be"
      ? url.pathname.slice(1)
      : host === "youtube.com"
        ? (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1])
        : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}
