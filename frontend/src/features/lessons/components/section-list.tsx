"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { card, errorText, focus, link, muted } from "@/components/ui/styles";
import { useApiError } from "@/lib/hooks";
import { addSection, deleteLesson, deleteSection, updateSection, type EditorCourse } from "../api";
import { useEditorAction } from "../hooks/use-lessons";
import { sectionSchema } from "../schemas";
import type { Selection } from "./lesson-editor-page";

type Props = { course: EditorCourse; selection: Selection | null; disabled: boolean; onSelect: (selection: Selection | null) => void };

const smallButton = `min-h-8 rounded-md px-2 text-sm text-muted hover:bg-brand-soft hover:text-foreground disabled:opacity-40 ${focus}`;

export function SectionList({ course, selection, disabled, onSelect }: Props) {
  const t = useTranslations("lessons");
  const errorMessage = useApiError();
  const action = useEditorAction();
  const [renaming, setRenaming] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      {course.sections.map((section, index) => (
        <section key={section.id} className="rounded-lg border border-line bg-surface">
          <div className="space-y-2 border-b border-line p-3">
            {renaming === section.id ? (
              <SectionForm
                title={section.title}
                submitLabel={t("save")}
                onSave={async (title) => {
                  await action.mutateAsync(() => updateSection(section.id, { title }));
                  setRenaming(null);
                }}
              />
            ) : (
              <h2 className="px-2 font-semibold break-words">{section.title}</h2>
            )}
            {!disabled && (
              <div className="flex flex-wrap gap-1">
                <button type="button" className={smallButton} onClick={() => setRenaming(renaming === section.id ? null : section.id)}>
                  {renaming === section.id ? t("cancel") : t("rename")}
                </button>
                <button
                  type="button"
                  className={smallButton}
                  disabled={index === 0 || action.isPending}
                  aria-label={t("move_up", { title: section.title })}
                  onClick={() => action.mutate(() => updateSection(section.id, { position: index }))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={smallButton}
                  disabled={index === course.sections.length - 1 || action.isPending}
                  aria-label={t("move_down", { title: section.title })}
                  onClick={() => action.mutate(() => updateSection(section.id, { position: index + 2 }))}
                >
                  ↓
                </button>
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
          <ul className="p-2">
            {section.lessons.map((lesson) => {
              const isOpen = selection?.lesson?.id === lesson.id;
              return (
                <li key={lesson.id} className="flex items-center">
                  <button
                    type="button"
                    disabled={disabled}
                    aria-pressed={isOpen}
                    className={`min-w-0 flex-1 rounded-md px-2 py-2 text-left text-sm enabled:hover:bg-brand-soft aria-pressed:bg-brand-soft aria-pressed:font-semibold aria-pressed:text-brand ${focus}`}
                    onClick={() => onSelect({ sectionId: section.id, lesson })}
                  >
                    <span className="block break-words">{lesson.title}</span>
                    <span className="text-xs font-normal text-muted">
                      {t(`type.${lesson.type}`)}
                      {lesson.is_preview && ` · ${t("free_preview")}`}
                    </span>
                  </button>
                  {!disabled && (
                    <ConfirmButton
                      label={t("delete")}
                      title={t("delete_lesson", { title: lesson.title })}
                      danger
                      className={smallButton}
                      onConfirm={async () => {
                        await action.mutateAsync(() => deleteLesson(lesson.id));
                        if (isOpen) onSelect(null);
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
          {!disabled && (
            <button
              type="button"
              className={`${link} mx-4 mb-4 text-sm`}
              onClick={() => onSelect({ sectionId: section.id, lesson: null })}
            >
              {t("add_lesson")}
            </button>
          )}
        </section>
      ))}
      <p role="alert" className={errorText}>
        {action.isError && errorMessage(action.error)}
      </p>
      {!disabled && (
        <section className={card}>
          <SectionForm
            title=""
            submitLabel={t("add_section")}
            onSave={(title) => action.mutateAsync(() => addSection(course.id, title))}
          />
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
