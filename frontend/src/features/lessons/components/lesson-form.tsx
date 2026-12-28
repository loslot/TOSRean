"use client";

import { useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { Field, Form, useZodForm } from "@/components/ui/form";
import type { CourseLesson } from "@/features/courses";
import { addLesson, updateLesson } from "../api";
import { useEditorAction } from "../hooks/use-lessons";
import { lessonSchema, type LessonFormValues } from "../schemas";
import { ChallengeForm } from "./challenge-form";
import type { Selection } from "./lesson-editor-page";
import { YoutubePicker } from "./youtube-picker";

const TYPES = ["TEXT", "VIDEO", "CODE"] as const;

const toValues = (lesson: CourseLesson | null): LessonFormValues => ({
  title: lesson?.title ?? "",
  type: lesson?.type ?? "TEXT",
  duration_minutes: String(lesson?.duration_minutes ?? ""),
  is_preview: lesson?.is_preview ?? false,
  content: lesson?.content ?? "",
  video_url: lesson?.video_url ?? "",
  challenge: {
    language: lesson?.challenge?.language ?? "javascript",
    starter_code: lesson?.challenge?.starter_code ?? "",
    solution_code: lesson?.challenge?.solution_code ?? "",
    tests: lesson?.challenge?.tests.map(({ name, code }) => ({ name, code })) ?? [{ name: "", code: "" }],
  },
});

export function LessonForm({ selection, onDone }: { selection: Selection; onDone: () => void }) {
  const t = useTranslations("lessons");
  const { sectionId, lesson } = selection;
  const action = useEditorAction();
  const form = useZodForm(lessonSchema, toValues(lesson));
  const type = useWatch({ control: form.control, name: "type" });

  return (
    <Form
      form={form}
      submitLabel={t("save")}
      onSave={async (values) => {
        await action.mutateAsync(() => (lesson ? updateLesson(lesson.id, values) : addLesson(sectionId, values)));
        onDone();
      }}
    >
      <Field form={form} name="title" label={t("lesson_title")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field form={form} name="type" label={t("lesson_type")} options={TYPES.map((value) => ({ value, label: t(`type.${value}`) }))} />
        <Field form={form} name="duration_minutes" type="number" label={t("minutes")} />
      </div>
      {type === "VIDEO" && <YoutubePicker form={form} />}
      <Field form={form} name="content" rows={type === "TEXT" ? 14 : 5} label={t(`content.${type}`)} />
      {type === "CODE" && <ChallengeForm form={form} />}
      <Field form={form} name="is_preview" type="checkbox" label={t("is_preview")} />
    </Form>
  );
}
