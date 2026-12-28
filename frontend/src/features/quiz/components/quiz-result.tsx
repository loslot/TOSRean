"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { card, muted, primaryButton, secondaryButton } from "@/components/ui/styles";
import type { AttemptReview, Score } from "../types";

type Props = { score: Score; questions: AttemptReview[]; onRetry: () => void };

export function QuizResult({ score, questions, onRetry }: Props) {
  const t = useTranslations("quiz");
  return (
    <div className="space-y-6">
      <section role="status" className={`${card} space-y-3 p-6`}>
        <h1 className={`text-2xl font-bold ${score.is_passed ? "text-success" : ""}`}>{score.is_passed ? t("passed") : t("failed")}</h1>
        <p className="text-5xl font-bold tabular-nums">{score.score_percent}%</p>
        <p className={muted}>{t("needed", { score: score.pass_score })}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {score.certificate_code && (
            <Link href={`/certificates/${score.certificate_code}`} className={primaryButton}>
              {t("certificate")}
            </Link>
          )}
          {!score.is_passed && score.attempts_left !== 0 && (
            <button type="button" className={primaryButton} onClick={onRetry}>
              {t("retry")}
            </button>
          )}
        </div>
        {score.attempts_left !== null && <p className={muted}>{t("attempts_left", { count: score.attempts_left })}</p>}
      </section>
      <h2 className="text-lg font-semibold">{t("answers")}</h2>
      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.id} className={`${card} space-y-3`}>
            <p className="font-medium break-words whitespace-pre-wrap">
              {index + 1}. {question.question_text}
            </p>
            <ul className="space-y-1 text-sm">
              {question.options.map((option) => {
                const isChosen = option.id === question.selected_option_id;
                const tone = option.is_correct ? "bg-success-soft text-success" : isChosen ? "bg-danger-soft text-danger" : "text-muted";
                const labels = [isChosen && t("your_answer"), option.is_correct && t("correct")].filter(Boolean).join(", ");
                return (
                  <li key={option.id} className={`rounded-md px-3 py-2 break-words ${tone}`}>
                    {option.option_text} {labels && <strong>({labels})</strong>}
                  </li>
                );
              })}
            </ul>
            {question.selected_option_id === null && <p className={muted}>{t("skipped")}</p>}
            {question.explanation && <p className="text-sm">{question.explanation}</p>}
          </li>
        ))}
      </ol>
      {!!score.is_passed && (
        <button type="button" className={secondaryButton} onClick={onRetry}>
          {t("back_quiz")}
        </button>
      )}
    </div>
  );
}
