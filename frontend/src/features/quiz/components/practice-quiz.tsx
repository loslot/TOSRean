"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { card, muted, primaryButton, secondaryButton } from "@/components/ui/styles";
import type { PracticeQuestion } from "../types";

const PASS_SCORE = 60;

type Answers = Record<number, number>;

/** The quiz of a tutorial. The browser grades it and nothing is saved, so it needs no login. */
export function PracticeQuiz({ questions }: { questions: PracticeQuestion[] }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [isDone, setIsDone] = useState(false);

  if (!isDone) return <Questions questions={questions} answers={answers} onChange={setAnswers} onDone={() => setIsDone(true)} />;
  return (
    <Result
      questions={questions}
      answers={answers}
      onRetry={() => {
        setAnswers({});
        setIsDone(false);
      }}
    />
  );
}

type QuestionsProps = { questions: PracticeQuestion[]; answers: Answers; onChange: (answers: Answers) => void; onDone: () => void };

function Questions({ questions, answers, onChange, onDone }: QuestionsProps) {
  const t = useTranslations("quiz");
  const missing = questions.length - Object.keys(answers).length;

  return (
    <form
      className="space-y-5"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onDone();
      }}
    >
      {questions.map(({ question, options }, index) => (
        <fieldset key={question} className={card}>
          <legend className="float-left mb-4 w-full font-medium break-words whitespace-pre-wrap">
            {index + 1}. {question}
          </legend>
          <div className="clear-both space-y-2">
            {options.map((option, position) => (
              <label
                key={option}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-line px-4 py-3 hover:border-brand has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-2 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name={`question-${index}`}
                  className="mt-1.5 accent-brand"
                  checked={answers[index] === position}
                  onChange={() => onChange({ ...answers, [index]: position })}
                />
                <span className="min-w-0 break-words">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {missing > 0 && <p className={muted}>{t("missing", { count: missing })}</p>}
      <button className={primaryButton} disabled={missing > 0}>
        {t("submit")}
      </button>
    </form>
  );
}

function Result({ questions, answers, onRetry }: { questions: PracticeQuestion[]; answers: Answers; onRetry: () => void }) {
  const t = useTranslations("quiz");
  const heading = useRef<HTMLHeadingElement>(null);
  const correct = questions.filter((question, index) => answers[index] === question.correct).length;
  const score = Math.round((correct / questions.length) * 100);
  const isPassed = score >= PASS_SCORE;

  // The send button was at the bottom of the page and is gone now.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <div className="space-y-5">
      <section className={`${card} space-y-3 p-6`}>
        <h3 ref={heading} tabIndex={-1} className={`text-2xl font-bold outline-none ${isPassed ? "text-success" : ""}`}>
          {isPassed ? t("passed") : t("failed")}
        </h3>
        <p className="text-5xl font-bold tabular-nums">{score}%</p>
        <p className={muted}>
          {t("correct_count", { correct, total: questions.length })} {t("needed", { score: PASS_SCORE })}
        </p>
        <button type="button" className={isPassed ? secondaryButton : primaryButton} onClick={onRetry}>
          {t("retry")}
        </button>
      </section>
      <h3 className="text-lg font-semibold">{t("answers")}</h3>
      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.question} className={`${card} space-y-3`}>
            <p className="font-medium break-words whitespace-pre-wrap">
              {index + 1}. {question.question}
            </p>
            <ul className="space-y-1 text-sm">
              {question.options.map((option, position) => {
                const isChosen = position === answers[index];
                const isCorrect = position === question.correct;
                const tone = isCorrect ? "bg-success-soft text-success" : isChosen ? "bg-danger-soft text-danger" : "text-muted";
                const labels = [isChosen && t("your_answer"), isCorrect && t("correct")].filter(Boolean).join(", ");
                return (
                  <li key={option} className={`rounded-md px-3 py-2 break-words ${tone}`}>
                    {option} {labels && <strong>({labels})</strong>}
                  </li>
                );
              })}
            </ul>
            <p className="text-sm">{question.explanation}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
