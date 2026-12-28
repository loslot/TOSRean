"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useEffectEvent, useState, type FormEvent } from "react";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { card, errorText, link, muted, primaryButton, title } from "@/components/ui/styles";
import { useApiError } from "@/lib/hooks";
import { isSample } from "../api";
import { useQuiz, useStartAttempt, useSubmitAttempt } from "../hooks/use-quiz";
import { ATTEMPT_MINUTES } from "../schemas";
import type { Attempt, AttemptReview, QuizInfo, Score } from "../types";
import { QuizResult } from "./quiz-result";

type Result = { score: Score; questions: AttemptReview[] };

export function QuizPage({ courseId }: { courseId: number }) {
  const t = useTranslations("quiz");
  const quiz = useQuiz(courseId);
  const start = useStartAttempt(courseId);
  const [result, setResult] = useState<Result | null>(null);

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <SampleNotice show={isSample} />
      <Link href={`/learn/${courseId}`} className={`${link} text-sm`}>
        {t("back_course")}
      </Link>
      {result ? (
        <QuizResult
          {...result}
          onRetry={() => {
            start.reset();
            setResult(null);
          }}
        />
      ) : start.data ? (
        <TakeQuiz key={start.data.id} attempt={start.data} onDone={setResult} />
      ) : (
        <QueryView query={quiz}>
          {(info) => <QuizIntro quiz={info} isPending={start.isPending} error={start.error} onStart={() => start.mutate()} />}
        </QueryView>
      )}
    </main>
  );
}

type IntroProps = { quiz: QuizInfo; isPending: boolean; error: unknown; onStart: () => void };

function QuizIntro({ quiz, isPending, error, onStart }: IntroProps) {
  const t = useTranslations("quiz");
  const errorMessage = useApiError();
  const hasAttempts = quiz.max_attempts === null || quiz.attempts_used < quiz.max_attempts;
  const facts = [
    [t("questions"), quiz.questions_count],
    [t("pass_score"), `${quiz.pass_score}%`],
    [t("time"), t("minutes", { count: ATTEMPT_MINUTES })],
    [t("attempts"), quiz.max_attempts === null ? t("unlimited") : `${quiz.attempts_used} / ${quiz.max_attempts}`],
    ...(quiz.best_score === null ? [] : [[t("best_score"), `${quiz.best_score}%`]]),
  ];

  return (
    <div className={`${card} space-y-5 p-6`}>
      <h1 className={title}>{quiz.title}</h1>
      {quiz.instructions && <p className="whitespace-pre-wrap">{quiz.instructions}</p>}
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className={muted}>{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className={muted}>{t("ai_locked")}</p>
      <button type="button" className={primaryButton} disabled={isPending || !quiz.is_unlocked || !hasAttempts} onClick={onStart}>
        {t("start")}
      </button>
      {!quiz.is_unlocked && <p className="text-warning">{t("finish_lessons")}</p>}
      {!hasAttempts && <p className="text-warning">{t("no_attempts")}</p>}
      <p role="alert" className={errorText}>
        {!!error && errorMessage(error)}
      </p>
    </div>
  );
}

function TakeQuiz({ attempt, onDone }: { attempt: Attempt; onDone: (result: Result) => void }) {
  const t = useTranslations("quiz");
  const errorMessage = useApiError();
  const submit = useSubmitAttempt(attempt.id);
  const [chosen, setChosen] = useState<Record<number, number>>({});
  const missing = attempt.questions.filter((question) => !chosen[question.id]).length;

  function send() {
    if (submit.isPending) return;
    const answers = attempt.questions.map(({ id }) => ({ question_id: id, option_id: chosen[id] ?? null }));
    submit.mutate(answers, { onSuccess: onDone });
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send();
      }}
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-background py-3">
        <p className="font-medium">{t("answered", { count: attempt.questions.length - missing, total: attempt.questions.length })}</p>
        <Timer startedAt={attempt.started_at} onEnd={send} />
      </div>
      {attempt.questions.map((question, index) => (
        <fieldset key={question.id} className={card}>
          <legend className="float-left mb-4 w-full font-medium break-words whitespace-pre-wrap">
            {index + 1}. {question.question_text}
          </legend>
          <div className="clear-both space-y-2">
            {question.options.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-line px-4 py-3 hover:border-brand has-checked:border-brand has-checked:bg-brand-soft has-focus-visible:outline-2 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  className="mt-1.5 accent-brand"
                  checked={chosen[question.id] === option.id}
                  onChange={() => setChosen((old) => ({ ...old, [question.id]: option.id }))}
                />
                <span className="min-w-0 break-words">{option.option_text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="space-y-2">
        {missing > 0 && <p className={muted}>{t("missing", { count: missing })}</p>}
        <button className={primaryButton} disabled={submit.isPending}>
          {t("submit")}
        </button>
        <p role="alert" className={errorText}>
          {submit.isError && errorMessage(submit.error)}
        </p>
      </div>
    </form>
  );
}

/** Counts down and sends the answers when the time ends. */
function Timer({ startedAt, onEnd }: { startedAt: string; onEnd: () => void }) {
  const t = useTranslations("quiz");
  const [seconds, setSeconds] = useState(ATTEMPT_MINUTES * 60);
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    const endsAt = new Date(startedAt).getTime() + ATTEMPT_MINUTES * 60_000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSeconds(left);
      if (left > 0) return;
      clearInterval(timer);
      end();
    }, 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  const text = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <p className={`tabular-nums ${seconds < 300 ? "font-semibold text-danger" : "text-muted"}`}>
      {t("time_left")}: {text}
    </p>
  );
}
