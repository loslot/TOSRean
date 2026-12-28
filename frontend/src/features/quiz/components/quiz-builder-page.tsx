"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Form, useZodForm } from "@/components/ui/form";
import { Empty, QueryView, SampleNotice } from "@/components/ui/states";
import { areaPage, card, dangerButton, link, muted, primaryButton, secondaryButton, title } from "@/components/ui/styles";
import type { CourseQuiz } from "@/features/courses";
import { deleteQuestion, deleteQuiz, isSample, saveQuiz } from "../api";
import { useBuilder, useBuilderAction } from "../hooks/use-quiz";
import { quizSchema } from "../schemas";
import type { Question } from "../types";
import { QuestionForm } from "./question-form";

export function QuizBuilderPage({ courseId }: { courseId: number }) {
  const t = useTranslations("quiz");
  const course = useBuilder(courseId);
  return (
    <main className={areaPage}>
      <SampleNotice show={isSample} />
      <Link href={`/instructor/courses/${courseId}/edit`} className={`${link} text-sm`}>
        {t("back_edit")}
      </Link>
      <QueryView query={course}>
        {(data) => (
          <>
            <div>
              <h1 className={title}>{t("builder")}</h1>
              <p className="text-muted">{data.title}</p>
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
              {data.quiz ? <Questions quiz={data.quiz} /> : <Empty>{t("save_first")}</Empty>}
              <QuizSettings courseId={courseId} quiz={data.quiz} />
            </div>
          </>
        )}
      </QueryView>
    </main>
  );
}

function QuizSettings({ courseId, quiz }: { courseId: number; quiz: CourseQuiz | null }) {
  const t = useTranslations("quiz");
  const action = useBuilderAction();
  const form = useZodForm(quizSchema, {
    title: quiz?.title ?? "",
    instructions: quiz?.instructions ?? "",
    pass_score: String(quiz?.pass_score ?? 60),
    max_attempts: String(quiz?.max_attempts ?? ""),
  });

  return (
    <section className={`${card} order-first space-y-4 lg:order-none`}>
      <h2 className="font-semibold">{t("settings")}</h2>
      <Form
        form={form}
        submitLabel={t("save")}
        doneMessage={t("saved")}
        onSave={(values) => action.mutateAsync(() => saveQuiz(courseId, values))}
      >
        <Field form={form} name="title" label={t("quiz_title")} />
        <Field form={form} name="instructions" rows={4} label={t("instructions")} />
        <Field form={form} name="pass_score" type="number" label={t("pass_score_percent")} />
        <Field form={form} name="max_attempts" type="number" label={t("max_attempts")} hint={t("max_attempts_help")} />
      </Form>
      {quiz && (
        <div className="border-t border-line pt-4">
          <ConfirmButton
            label={t("delete_quiz")}
            title={t("delete_quiz_title")}
            danger
            className={dangerButton}
            onConfirm={() => action.mutateAsync(() => deleteQuiz(courseId))}
          >
            <p className={muted}>{t("locked_help")}</p>
          </ConfirmButton>
        </div>
      )}
    </section>
  );
}

function Questions({ quiz }: { quiz: CourseQuiz }) {
  const t = useTranslations("quiz");
  const action = useBuilderAction();
  const [editing, setEditing] = useState<Question | "new" | null>(null);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{t("questions_count", { count: quiz.questions.length })}</h2>
        <button type="button" className={primaryButton} onClick={() => setEditing("new")}>
          {t("add_question")}
        </button>
      </div>
      <p className={muted}>{t("locked_help")}</p>
      {quiz.questions.length === 0 && <Empty>{t("no_questions")}</Empty>}
      <ol className="space-y-4">
        {quiz.questions.map((question, index) => (
          <li key={question.id} className={`${card} space-y-3`}>
            <p className="font-medium break-words whitespace-pre-wrap">
              {index + 1}. {question.question_text}
            </p>
            <ul className="space-y-1 text-sm">
              {question.options.map((option) => (
                <li
                  key={option.id}
                  className={`rounded-md px-3 py-2 break-words ${option.is_correct ? "bg-success-soft font-medium text-success" : "text-muted"}`}
                >
                  {option.option_text} {option.is_correct && `(${t("correct")})`}
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <button type="button" className={secondaryButton} onClick={() => setEditing(question)}>
                {t("edit")}
              </button>
              <ConfirmButton
                label={t("delete")}
                title={t("delete_question", { number: index + 1 })}
                danger
                className={dangerButton}
                onConfirm={() => action.mutateAsync(() => deleteQuestion(question.id))}
              />
            </div>
          </li>
        ))}
      </ol>
      {editing && (
        <Dialog wide title={editing === "new" ? t("add_question") : t("edit_question")} onClose={() => setEditing(null)}>
          <QuestionForm quizId={quiz.id} question={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
        </Dialog>
      )}
    </section>
  );
}
