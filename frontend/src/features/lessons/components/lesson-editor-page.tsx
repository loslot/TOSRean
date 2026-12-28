"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, QueryView, SampleNotice } from "@/components/ui/states";
import { areaPage, card, link, title } from "@/components/ui/styles";
import type { CourseLesson } from "@/features/courses";
import { isSample, type EditorCourse } from "../api";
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
      <SampleNotice show={isSample} />
      <Link href={`/instructor/courses/${courseId}/edit`} className={`${link} text-sm`}>
        {t("back")}
      </Link>
      <QueryView query={course}>{(data) => <Editor course={data} />}</QueryView>
    </main>
  );
}

function Editor({ course }: { course: EditorCourse }) {
  const t = useTranslations("lessons");
  const [selection, setSelection] = useState<Selection | null>(null);
  const isLocked = course.status === "PENDING";

  return (
    <>
      <div>
        <h1 className={title}>{t("lessons")}</h1>
        <p className="text-muted">{course.title}</p>
      </div>
      {isLocked && <p className="rounded-md bg-warning-soft px-4 py-3 text-sm text-warning">{t("locked")}</p>}
      <div className="grid items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <SectionList course={course} selection={selection} disabled={isLocked} onSelect={setSelection} />
        {selection ? (
          <section className={card}>
            <h2 className="mb-4 font-semibold">{selection.lesson ? t("edit_lesson") : t("add_lesson")}</h2>
            <LessonForm
              key={`${selection.sectionId}-${selection.lesson?.id ?? "new"}`}
              selection={selection}
              onDone={() => setSelection(null)}
            />
          </section>
        ) : (
          <Empty>{t("choose_lesson")}</Empty>
        )}
      </div>
    </>
  );
}
