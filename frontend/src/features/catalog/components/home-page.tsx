"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AngkorScene } from "@/components/layout/angkor-scene";
import { Empty, QueryView } from "@/components/ui/states";
import { card, link, muted, primaryButton, secondaryButton } from "@/components/ui/styles";
import { CodeRunner } from "@/features/playground";
import { useCatalog } from "../hooks/use-catalog";
import { NO_FILTERS } from "../schemas";
import { CourseCard } from "./course-card";

const STEPS = ["learn", "practice", "help", "prove"] as const;
const KHMER_NUMBERS = ["១", "២", "៣", "៤"];
const FIRST_CODE = 'const words = ["សួស្ដី", "Hello"];\n\nfor (const word of words) {\n  console.log(word + ", TOSRean!");\n}\n';

export function HomePage() {
  const t = useTranslations("catalog");
  const courses = useCatalog(NO_FILTERS);
  const [code, setCode] = useState(FIRST_CODE);

  return (
    <main>
      <AngkorScene>
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-10 md:pt-14 lg:grid-cols-2">
          <div className="space-y-5">
            <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">{t("home.title")}</h1>
            <p className="max-w-prose text-lg">{t("home.text")}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/courses" className={primaryButton}>
                {t("home.browse")}
              </Link>
              <Link href="/playground" className={secondaryButton}>
                {t("home.playground")}
              </Link>
            </div>
          </div>
          <div className={card}>
            <h2 className="mb-3 font-semibold">{t("home.try")}</h2>
            <CodeRunner language="javascript" code={code} onChange={setCode} height="10rem" />
          </div>
        </section>
      </AngkorScene>

      <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12 md:py-16">
        <section className="space-y-5">
          <h2 className="text-2xl font-bold">{t("home.how")}</h2>
          <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step} className="space-y-1 bg-surface p-5">
                <p aria-hidden="true" lang="km" className="text-4xl leading-normal font-bold text-gold">
                  {KHMER_NUMBERS[index]}
                </p>
                <h3 className="font-semibold">{t(`home.steps.${step}.title`)}</h3>
                <p className={muted}>{t(`home.steps.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl font-bold">{t("home.newest")}</h2>
            <Link href="/courses" className={`${link} text-sm`}>
              {t("home.all")}
            </Link>
          </div>
          <QueryView query={courses}>
            {({ data }) =>
              data.length === 0 ? (
                <Empty>{t("no_courses")}</Empty>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.slice(0, 3).map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              )
            }
          </QueryView>
        </section>
      </div>
    </main>
  );
}
