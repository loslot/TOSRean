"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { focus, link, muted, page, primaryButton, secondaryButton, title } from "@/components/ui/styles";
import { CodeRunner } from "@/features/playground";
import { PracticeQuiz } from "@/features/quiz";
import type { Locale } from "@/lib/locale";
import { TUTORIALS } from "../content";
import { QUIZZES } from "../quizzes";
import type { Tutorial, TutorialStep } from "../types";
import { NextCourses } from "./tutorial-list-page";

/** The page of the route checks that the slug exists. */
export function TutorialPage({ slug }: { slug: string }) {
  const tutorial = TUTORIALS.find((item) => item.slug === slug);
  return tutorial && <Steps tutorial={tutorial} />;
}

function Steps({ tutorial }: { tutorial: Tutorial }) {
  const t = useTranslations("tutorials");
  const locale = useLocale() as Locale;
  const [index, setIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const { steps, language } = tutorial;
  // The quiz comes after the last step.
  const step: TutorialStep | undefined = steps[index];
  const names = [...steps.map((item) => item.title[locale]), t("quiz")];
  const questions = QUIZZES[tutorial.slug].map(({ question, options, correct, explanation }) => ({
    question: question[locale],
    options: options.map((option) => option[locale]),
    correct,
    explanation: explanation[locale],
  }));

  /** The buttons are below the code, so go back up to the start of the new step. */
  function open(next: number) {
    setIndex(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }

  return (
    <main className={page}>
      <div className="space-y-2">
        <Link href="/tutorials" className={`${link} text-sm`}>
          {t("back")}
        </Link>
        <h1 className={title}>{tutorial.title[locale]}</h1>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label={t("outline")} className="rounded-lg border border-line bg-surface p-2">
          <ol>
            {names.map((name, number) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={number === index ? "step" : undefined}
                  onClick={() => setIndex(number)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm hover:bg-brand-soft aria-[current=step]:bg-brand-soft aria-[current=step]:font-semibold aria-[current=step]:text-brand ${focus}`}
                >
                  {number + 1}. {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <section className="space-y-5">
          <div className="space-y-1">
            <p className={muted}>{t("step_of", { step: index + 1, total: names.length })}</p>
            <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-none">
              {names[index]}
            </h2>
          </div>
          {step ? (
            <>
              <p className="max-w-prose leading-relaxed whitespace-pre-wrap">{step.text[locale]}</p>
              {/* A new key gives each step its own code and output. */}
              <Example key={index} step={step} language={language} />
            </>
          ) : (
            <>
              <p className="max-w-prose">{t("quiz_help")}</p>
              <PracticeQuiz questions={questions} />
            </>
          )}
          <div className="flex justify-between gap-3">
            <button type="button" className={secondaryButton} disabled={index === 0} onClick={() => open(index - 1)}>
              {t("previous")}
            </button>
            {step && (
              <button type="button" className={primaryButton} onClick={() => open(index + 1)}>
                {index === steps.length - 1 ? t("open_quiz") : t("next")}
              </button>
            )}
          </div>
          {!step && <NextCourses />}
        </section>
      </div>
    </main>
  );
}

function Example({ step, language }: { step: TutorialStep; language: Tutorial["language"] }) {
  const t = useTranslations("tutorials");
  const [code, setCode] = useState(step.code);
  return (
    <CodeRunner language={language} code={code} onChange={setCode} height="14rem">
      <button type="button" className={secondaryButton} disabled={code === step.code} onClick={() => setCode(step.code)}>
        {t("reset")}
      </button>
    </CodeRunner>
  );
}
