"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { focus, muted, secondaryButton } from "@/components/ui/styles";
import type { Outline } from "../types";
import { ProgressBar } from "./progress-bar";

type Props = { outline: Outline; lessonId: number | null; onSelect: (lessonId: number) => void };

export function CourseOutline({ outline, lessonId, onSelect }: Props) {
  const t = useTranslations("learning");
  const isFinished = outline.progress_percent >= 100;

  return (
    <nav aria-label={t("outline")} className="space-y-4">
      <ProgressBar percent={outline.progress_percent} />
      {outline.sections.map((section) => (
        <div key={section.id}>
          <h3 className="mb-1 px-2 text-sm font-semibold">{section.title}</h3>
          <ul>
            {section.lessons.map((lesson) => (
              <li key={lesson.id}>
                <button
                  type="button"
                  aria-current={lesson.id === lessonId ? "page" : undefined}
                  className={`flex w-full items-start gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-brand-soft aria-[current]:bg-brand-soft aria-[current]:font-semibold aria-[current]:text-brand ${focus}`}
                  onClick={() => onSelect(lesson.id)}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border text-[0.625rem] ${lesson.is_completed ? "border-success bg-success text-surface" : "border-muted"}`}
                  >
                    {lesson.is_completed && "✓"}
                  </span>
                  <span className="min-w-0 break-words">
                    {lesson.title}
                    <span className="block text-xs font-normal text-muted">
                      {t(`type.${lesson.type}`)}
                      {lesson.is_completed && ` · ${t("done")}`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {outline.has_quiz && (
        <div className="space-y-2 border-t border-line pt-4">
          <Link href={`/learn/${outline.course.id}/quiz`} className={`${secondaryButton} w-full`}>
            {t("quiz")}
          </Link>
          {!isFinished && <p className={muted}>{t("quiz_locked")}</p>}
        </div>
      )}
    </nav>
  );
}
