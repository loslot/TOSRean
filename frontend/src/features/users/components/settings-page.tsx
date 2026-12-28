"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useId, useState } from "react";
import { card, muted, title } from "@/components/ui/styles";
import { useIsBrowser } from "@/lib/hooks";
import { LOCALES, saveLocale, type Locale } from "@/lib/locale";
import { readTextSize, saveTextSize, TEXT_SIZES } from "@/lib/text-size";

const THEMES = ["system", "light", "dark"] as const;

/** Settings are saved in this browser, so guests can use them too. */
export function SettingsPage() {
  const t = useTranslations("users.settings");
  // The theme and the text size are only known in the browser.
  const isBrowser = useIsBrowser();

  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8">
      <div className="space-y-1">
        <h1 className={title}>{t("title")}</h1>
        <p className={muted}>{t("help")}</p>
      </div>
      <LanguageSetting />
      {isBrowser && (
        <>
          <ThemeSetting />
          <TextSizeSetting />
        </>
      )}
    </main>
  );
}

type ChoicesProps<T extends string> = { legend: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void };

function Choices<T extends string>({ legend, value, options, onChange }: ChoicesProps<T>) {
  const name = useId();
  return (
    <fieldset className={card}>
      <legend className="float-left mb-3 w-full font-semibold">{legend}</legend>
      <div className="clear-both flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-line px-4 text-sm has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name={name}
              className="accent-brand"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function LanguageSetting() {
  const t = useTranslations("users.settings");
  const router = useRouter();
  const locale = useLocale() as Locale;
  return (
    <Choices
      legend={t("language")}
      value={locale}
      options={(Object.keys(LOCALES) as Locale[]).map((value) => ({ value, label: LOCALES[value] }))}
      onChange={(value) => {
        saveLocale(value);
        router.refresh();
      }}
    />
  );
}

function ThemeSetting() {
  const t = useTranslations("users.settings");
  const { theme, setTheme } = useTheme();
  return (
    <Choices
      legend={t("theme")}
      value={THEMES.find((value) => value === theme) ?? "system"}
      options={THEMES.map((value) => ({ value, label: t(`themes.${value}`) }))}
      onChange={setTheme}
    />
  );
}

function TextSizeSetting() {
  const t = useTranslations("users.settings");
  const [size, setSize] = useState(readTextSize);
  return (
    <Choices
      legend={t("text_size")}
      value={size}
      options={TEXT_SIZES.map((value) => ({ value, label: t(`sizes.${value}`) }))}
      onChange={(value) => {
        saveTextSize(value);
        setSize(value);
      }}
    />
  );
}
