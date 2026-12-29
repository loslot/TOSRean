"use client";

import { useTranslations } from "next-intl";
import { Field, Form, useZodForm } from "@/components/ui/form";
import type { CourseLesson } from "@/features/courses";
import { addLesson, updateLesson } from "../api";
import { useEditorAction } from "../hooks/use-lessons";
import { lessonSchema, type LessonFormValues } from "../schemas";
import type { Selection } from "./lesson-editor-page";
import { YoutubePicker } from "./youtube-picker";

const toValues = (lesson: CourseLesson | null): LessonFormValues => ({
  title: lesson?.title ?? "",
  video_url: lesson?.video_url ?? "",
  duration_minutes: String(lesson?.duration_minutes ?? ""),
  content: lesson?.content ?? "",
  is_preview: lesson?.is_preview ?? false,
});

export function LessonForm({ selection, onDone }: { selection: Selection; onDone: () => void }) {
  const t = useTranslations("lessons");
  const { sectionId, lesson } = selection;
  const action = useEditorAction();
  const form = useZodForm(lessonSchema, toValues(lesson));

  return (
    <Form
      form={form}
      submitLabel={t("save")}
      onSave={async (values) => {
        await action.mutateAsync(() => (lesson ? updateLesson(lesson.id, values) : addLesson(sectionId, values)));
        onDone();
      }}
    >
      <YoutubePicker form={form} />
      <Field form={form} name="title" label={t("lesson_title")} />
      <Field form={form} name="duration_minutes" type="number" label={t("minutes")} />
      <Field form={form} name="content" rows={5} label={t("notes")} />
      <Field form={form} name="is_preview" type="checkbox" label={t("is_preview")} />
    </Form>
  );
}
