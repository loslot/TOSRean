"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, QueryView, SampleNotice } from "@/components/ui/states";
import { badge, card, errorText, link, primaryButton, secondaryButton, title, tones } from "@/components/ui/styles";
import { AiPanel } from "@/features/ai-tutor";
import { LessonContent } from "@/features/lessons";
import { useApiError } from "@/lib/hooks";
import { isSample } from "../api";
import { useCompleteLesson, useLesson, useOutline } from "../hooks/use-learning";
import type { LearningLesson, Outline } from "../types";
import { CodeLesson } from "./code-lesson";
import { CourseOutline } from "./course-outline";

export function LessonPlayerPage({ courseId }: { courseId: number }) {
  const outline = useOutline(courseId);
  return (
    <main className="mx-auto w-full max-w-[90rem] space-y-6 px-4 py-6">
      <SampleNotice show={isSample} />
      <QueryView query={outline}>{(data) => <Player outline={data} />}</QueryView>
    </main>
  );
}

function Player({ outline }: { outline: Outline }) {
  const t = useTranslations("learning");
  const lessons = outline.sections.flatMap((section) => section.lessons);
  const [lessonId, setLessonId] = useState(outline.continue_lesson_id ?? lessons[0]?.id ?? null);
  const next = lessons[lessons.findIndex((lesson) => lesson.id === lessonId) + 1];

  function open(id: number) {
    setLessonId(id);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* On phones the lesson comes first. */}
      <aside className={`${card} order-last lg:order-none`}>
        <Link href="/my-courses" className={`${link} text-sm`}>
          {t("my_courses")}
        </Link>
        <h2 className="mt-2 mb-3 font-semibold break-words">{outline.course.title}</h2>
        <CourseOutline outline={outline} lessonId={lessonId} onSelect={open} />
      </aside>
      {lessonId === null ? (
        <Empty>{t("no_lessons")}</Empty>
      ) : (
        <CurrentLesson key={lessonId} courseId={outline.course.id} lessonId={lessonId} onNext={next && (() => open(next.id))} />
      )}
    </div>
  );
}

type LessonProps = { courseId: number; lessonId: number; onNext?: () => void };

function CurrentLesson({ courseId, lessonId, onNext }: LessonProps) {
  const t = useTranslations("learning");
  const lesson = useLesson(courseId, lessonId);

  return (
    <div className="min-w-0 space-y-6">
      <QueryView query={lesson}>
        {(data) => (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className={`${title} min-w-0 break-words`}>{data.title}</h1>
              {data.is_completed && <span className={`${badge} ${tones.success}`}>{t("done")}</span>}
            </div>
            {data.challenge ? (
              <CodeLesson courseId={courseId} lesson={data} challenge={data.challenge} />
            ) : (
              <StudyLesson courseId={courseId} lesson={data} />
            )}
          </>
        )}
      </QueryView>
      {onNext && (
        <button type="button" className={secondaryButton} onClick={onNext}>
          {t("next_lesson")}
        </button>
      )}
    </div>
  );
}

/** A video or text lesson. The student marks it complete. */
function StudyLesson({ courseId, lesson }: { courseId: number; lesson: LearningLesson }) {
  const t = useTranslations("learning");
  const errorMessage = useApiError();
  const complete = useCompleteLesson(courseId, lesson.id);
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className={`${card} space-y-5`}>
        <LessonContent lesson={lesson} />
        {!lesson.is_completed && (
          <button type="button" className={primaryButton} disabled={complete.isPending} onClick={() => complete.mutate()}>
            {t("complete")}
          </button>
        )}
        <p role="alert" className={errorText}>
          {complete.isError && errorMessage(complete.error)}
        </p>
      </div>
      {/* Sample lessons do not exist on the server, so their ids are not sent. */}
      <AiPanel lessonId={isSample ? undefined : lesson.id} code="" />
    </div>
  );
}
