"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { enter, errorText, muted, secondaryButton } from "@/components/ui/styles";
import { useApiError } from "@/lib/hooks";
import { addSection, deleteLesson, deleteSection, moveLesson, updateSection, type EditorCourse } from "../api";
import { useEditorAction } from "../hooks/use-lessons";
import { sectionSchema } from "../schemas";
import type { Selection } from "./lesson-editor-page";
import { LessonRow } from "./lesson-row";
import { MoveButtons, smallButton } from "./move-buttons";

type Props = { course: EditorCourse; selection: Selection | null; disabled: boolean; onSelect: (selection: Selection | null) => void };

export function SectionList({ course, selection, disabled, onSelect }: Props) {
  const t = useTranslations("lessons");
  const errorMessage = useApiError();
  const action = useEditorAction();
  const [renaming, setRenaming] = useState<number | null>(null);

  return (
    <div className="min-w-0 space-y-4">
      {course.sections.length === 0 && (
        <div className="space-y-1 rounded-lg bg-brand-soft p-5">
          <h2 className="font-semibold">{t("start_title")}</h2>
          <p className={muted}>{t("start_help")}</p>
        </div>
      )}
      {course.sections.map((section, index) => (
        <section key={section.id} className={`${enter} overflow-hidden rounded-lg border border-line bg-surface`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-background px-4 py-3">
            {renaming === section.id ? (
              <div className="w-full">
                <SectionForm
                  title={section.title}
                  submitLabel={t("save")}
                  onSave={async (title) => {
                    await action.mutateAsync(() => updateSection(section.id, { title }));
                    setRenaming(null);
                  }}
                />
              </div>
            ) : (
              <div className="min-w-0">
                <h2 className="font-semibold break-words">{section.title}</h2>
                <p className="text-xs text-muted">{t("lessons_count", { count: section.lessons.length })}</p>
              </div>
            )}
            {!disabled && (
              <div className="ml-auto flex">
                <button type="button" className={smallButton} onClick={() => setRenaming(renaming === section.id ? null : section.id)}>
                  {renaming === section.id ? t("cancel") : t("rename")}
                </button>
                <MoveButtons
                  title={section.title}
                  index={index}
                  count={course.sections.length}
                  disabled={action.isPending}
                  onMove={(position) => action.mutate(() => updateSection(section.id, { position }))}
                />
                <ConfirmButton
                  label={t("delete")}
                  title={t("delete_section", { title: section.title })}
                  danger
                  className={smallButton}
                  onConfirm={async () => {
                    await action.mutateAsync(() => deleteSection(section.id));
                    if (selection?.sectionId === section.id) onSelect(null);
                  }}
                >
                  <p className={muted}>{t("delete_section_help", { count: section.lessons.length })}</p>
                </ConfirmButton>
              </div>
            )}
          </div>
          {section.lessons.length === 0 && <p className={`${muted} px-4 pt-4`}>{t("no_lessons")}</p>}
          <ol className="divide-y divide-line">
            {section.lessons.map((lesson, lessonIndex) => {
              const isOpen = selection?.lesson?.id === lesson.id;
              return (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  index={lessonIndex}
                  count={section.lessons.length}
                  isOpen={isOpen}
                  disabled={disabled}
                  isBusy={action.isPending}
                  onOpen={() => onSelect({ sectionId: section.id, lesson })}
                  onMove={(position) => action.mutate(() => moveLesson(lesson.id, position))}
                  onDelete={async () => {
                    await action.mutateAsync(() => deleteLesson(lesson.id));
                    if (isOpen) onSelect(null);
                  }}
                />
              );
            })}
          </ol>
          {!disabled && (
            <div className="p-4">
              <button type="button" className={secondaryButton} onClick={() => onSelect({ sectionId: section.id, lesson: null })}>
                + {t("add_lesson")}
              </button>
            </div>
          )}
        </section>
      ))}
      <p role="alert" className={errorText}>
        {action.isError && errorMessage(action.error)}
      </p>
      {!disabled && (
        <section className="rounded-lg border-2 border-dashed border-line p-5">
          <h2 className="mb-3 font-semibold">{t("new_section")}</h2>
          <SectionForm title="" submitLabel={t("add_section")} onSave={(title) => action.mutateAsync(() => addSection(course.id, title))} />
        </section>
      )}
    </div>
  );
}

type SectionFormProps = { title: string; submitLabel: string; onSave: (title: string) => Promise<unknown> };

function SectionForm({ title, submitLabel, onSave }: SectionFormProps) {
  const t = useTranslations("lessons");
  const form = useZodForm(sectionSchema, { title });
  return (
    <Form
      form={form}
      submitLabel={submitLabel}
      onSave={async (values) => {
        await onSave(values.title);
        form.reset();
      }}
    >
      <Field form={form} name="title" label={t("section_title")} />
    </Form>
  );
}
