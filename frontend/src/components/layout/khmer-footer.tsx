"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { BoatRace, KiteField, LotusPond, MotionButton } from "./khmer-art";

/** Traditional proverbs. Their meanings are in messages/<language>/common.json. */
const SCENES = {
  boats: { Art: BoatRace, proverb: "ចេះមកពីរៀន មានមកពីរក" },
  kites: { Art: KiteField, proverb: "ធ្វើស្រែនឹងទឹក ធ្វើសឹកនឹងបាយ" },
  lotus: { Art: LotusPond, proverb: "តក់ៗពេញបំពង់" },
} as const;

/** The first match wins. Other pages show the lotus pond. */
const PAGES: [RegExp, keyof typeof SCENES][] = [
  [/^\/(courses|my-courses|plans)?(\/|$)/, "boats"],
  [/^\/(instructor|admin|badges|certificates|verify)(\/|$)/, "kites"],
];

/** Every page ends with a Khmer scene and a proverb that writes itself on a palm leaf. */
export function KhmerFooter() {
  const t = useTranslations("common.proverb");
  const pathname = usePathname();
  // These pages already show Angkor Wat.
  if (pathname === "/login" || pathname === "/register") return null;

  const scene = PAGES.find(([pattern]) => pattern.test(pathname))?.[1] ?? "lotus";
  const { Art, proverb } = SCENES[scene];

  return (
    <footer className="scene scene-footer relative isolate mt-auto overflow-hidden pt-10 pb-52 print:hidden">
      <svg aria-hidden="true" viewBox="0 0 1440 200" className="absolute bottom-3 left-1/2 -z-10 h-50 w-auto max-w-none -translate-x-1/2 overflow-visible">
        <Art />
      </svg>
      <figure className="mx-auto w-full max-w-xl px-4 text-center">
        <figcaption className="mb-2 text-sm">{t("title")}</figcaption>
        <blockquote key={scene} lang="km" className="palm-leaf">
          <p className="palm-leaf-text">{proverb}</p>
        </blockquote>
        <p className="mt-2 text-sm text-balance">{t(scene)}</p>
      </figure>
      <MotionButton />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-background">
        <div className="kbach bg-gold" />
      </div>
    </footer>
  );
}

/** Romduol petals (the national flower) and Khmer vowels. Left in %, times in seconds. */
const FALLING = [
  { left: 2, time: 26, delay: 3 },
  { text: "ឥ", left: 5, time: 34, delay: 20 },
  { left: 8, time: 30, delay: 14 },
  { text: "ឱ", left: 3, time: 38, delay: 31 },
  { left: 6, time: 28, delay: 23 },
  { left: 93, time: 29, delay: 8 },
  { text: "ឧ", left: 96, time: 36, delay: 12 },
  { left: 98, time: 25, delay: 18 },
  { text: "ឯ", left: 92, time: 33, delay: 27 },
  { left: 95, time: 31, delay: 1 },
];

/** Falls behind the content of every page, near the edges so it does not disturb reading. */
export function FallingPetals() {
  return (
    <div aria-hidden="true" className="khmer-drift pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none print:hidden">
      {FALLING.map(({ text, left, time, delay }) => (
        <span key={left} lang="km" className={text && "khmer-letter"} style={{ left: `${left}%`, animationDuration: `${time}s`, animationDelay: `${-delay}s` }}>
          {text ?? (
            <svg viewBox="0 0 20 26" width="18" height="23">
              <path d="M10 0C18 6 20 16 10 26C0 16 2 6 10 0Z" fill="var(--romduol)" />
              <path d="M10 4V21" stroke="var(--gold)" strokeWidth="1" opacity="0.6" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
