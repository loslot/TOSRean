"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { QueryView } from "@/components/ui/states";
import { areaPage, card, enter, link, title } from "@/components/ui/styles";
import { CourseStatusBadge, type CourseLesson } from "@/features/courses";
import type { EditorCourse } from "../api";
import { useEditorCourse } from "../hooks/use-lessons";
import { LessonForm } from "./lesson-form";
import { SectionList } from "./section-list";

/** The open lesson. Without a lesson the form adds a new one to the section. */
export type Selection = { sectionId: number; lesson: CourseLesson | null };

export function LessonEditorPage({ courseId }: { courseId: number }) {
  const t = useTranslations("lessons");
  const course = useEditorCourse(courseId);
  return (
    <main className={areaPage}>
      <Link href={`/instructor/courses/${courseId}/edit`} className={`${link} text-sm`}>
        ← {t("back")}
      </Link>
      <QueryView query={course}>{(data) => <Editor course={data} />}</QueryView>
    </main>
  );
}

function Editor({ course }: { course: EditorCourse }) {
  const t = useTranslations("lessons");
  const [selection, setSelection] = useState<Selection | null>(null);
  const isLocked = course.status === "PENDING";
  const lessons = course.sections.flatMap((section) => section.lessons);
  const minutes = lessons.reduce((sum, lesson) => sum + (lesson.duration_minutes ?? 0), 0);

  return (
    <div className={`${enter} space-y-6`}>
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className={title}>{course.title}</h1>
          <CourseStatusBadge status={course.status} />
        </div>
        <p className="text-muted">{t("help")}</p>
        <p className="text-sm font-medium">
          {t("sections_count", { count: course.sections.length })} · {t("lessons_count", { count: lessons.length })}
          {minutes > 0 && ` · ${t("minutes_count", { count: minutes })}`}
        </p>
      </header>
      {isLocked && <p className="rounded-md bg-warning-soft px-4 py-3 text-sm text-warning">{t("locked")}</p>}
      <div className={`grid items-start gap-6 ${selection ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]" : ""}`}>
        <SectionList course={course} selection={selection} disabled={isLocked} onSelect={setSelection} />
        {selection && !isLocked && (
          <LessonPanel
            key={`${selection.sectionId}-${selection.lesson?.id ?? "new"}`}
            selection={selection}
            onClose={() => setSelection(null)}
          />
        )}
      </div>
    </div>
  );
}

function LessonPanel({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const t = useTranslations("lessons");
  const ref = useRef<HTMLElement>(null);

  // On small screens the panel is under the list, so it could open out of sight.
  // The braces matter: newer browsers return a promise here, and React would take it for a cleanup function.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <section ref={ref} className={`${enter} ${card} scroll-my-4 xl:sticky xl:top-4`}>
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-line pb-3">
        <h2 className="text-lg font-semibold">{selection.lesson ? t("edit_lesson") : t("add_lesson")}</h2>
        <button type="button" className={`${link} text-sm`} onClick={onClose}>
          {t("close")}
        </button>
      </div>
      <LessonForm selection={selection} onDone={onClose} />
    </section>
  );
}
