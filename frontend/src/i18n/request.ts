import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";

const FEATURES = [
  "common", "auth", "users", "catalog", "playground", "courses", "ai-tutor",
  "lessons", "billing", "learning", "certificates", "badges", "quiz", "tutorials",
];

/** The language comes from the "locale" cookie. Each message file is one namespace: useTranslations("courses"). */
export default getRequestConfig(async () => {
  const locale = (await cookies()).get("locale")?.value === "en" ? "en" : "km";
  const files = await Promise.all(FEATURES.map((name) => import(`../messages/${locale}/${name}.json`)));

  return {
    locale,
    timeZone: "Asia/Phnom_Penh",
    messages: Object.fromEntries(FEATURES.map((name, index) => [name, files[index].default])),
  };
});
