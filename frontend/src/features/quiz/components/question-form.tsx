"use client";

import { useTranslations } from "next-intl";
import { useFieldArray, type Control, type FieldValues } from "react-hook-form";
import { Field, FieldError, Form, useZodForm } from "@/components/ui/form";
import { muted, secondaryButton } from "@/components/ui/styles";
import { addQuestion, updateQuestion } from "../api";
import { useBuilderAction } from "../hooks/use-quiz";
import { MAX_OPTIONS, MIN_OPTIONS, questionSchema } from "../schemas";
import type { Question } from "../types";

type Props = { quizId: number; question: Question | null; onDone: () => void };

export function QuestionForm({ quizId, question, onDone }: Props) {
  const t = useTranslations("quiz");
  const action = useBuilderAction();
  const correct = question?.options.findIndex((option) => option.is_correct) ?? -1;
  const form = useZodForm(questionSchema, {
    question_text: question?.question_text ?? "",
    explanation: question?.explanation ?? "",
    correct: correct < 0 ? "" : String(correct),
    options: question?.options.map(({ option_text }) => ({ option_text })) ?? [{ option_text: "" }, { option_text: "" }],
  });
  const options = useFieldArray({ control: form.control, name: "options" });

  function remove(index: number) {
    const chosen = Number(form.getValues("correct") || -1);
    options.remove(index);
    // The options after the removed one move up.
    if (chosen === index) form.setValue("correct", "");
    else if (chosen > index) form.setValue("correct", String(chosen - 1));
  }

  return (
    <Form
      form={form}
      submitLabel={t("save")}
      onSave={async (values) => {
        await action.mutateAsync(() => (question ? updateQuestion(question.id, values) : addQuestion(quizId, values)));
        onDone();
      }}
    >
      <Field form={form} name="question_text" rows={3} label={t("question")} />
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">{t("options")}</legend>
        <p className={muted}>{t("options_help")}</p>
        {options.fields.map((option, index) => (
          <div key={option.id} className="flex items-start gap-3">
            <input
              type="radio"
              value={String(index)}
              aria-label={t("mark_correct", { number: index + 1 })}
              className="mt-9 size-4 accent-brand"
              {...form.register("correct")}
            />
            <div className="min-w-0 flex-1">
              <Field form={form} name={`options.${index}.option_text`} label={t("option", { number: index + 1 })} />
            </div>
            <button
              type="button"
              className={`${secondaryButton} mt-6`}
              disabled={options.fields.length <= MIN_OPTIONS}
              aria-label={t("remove_option", { number: index + 1 })}
              onClick={() => remove(index)}
            >
              {t("delete")}
            </button>
          </div>
        ))}
        <FieldError control={form.control as unknown as Control<FieldValues, unknown, FieldValues>} name="correct" />
        <button
          type="button"
          className={secondaryButton}
          disabled={options.fields.length >= MAX_OPTIONS}
          onClick={() => options.append({ option_text: "" })}
        >
          {t("add_option")}
        </button>
      </fieldset>
      <Field form={form} name="explanation" rows={2} label={t("explanation")} hint={t("explanation_help")} />
    </Form>
  );
}
