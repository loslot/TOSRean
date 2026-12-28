"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useCourse, useCourseError, useReviewCourse } from "../hooks/use-courses";
import * as styles from "../styles";
import type { CourseLesson, CourseQuiz, FullCourse } from "../types";
import { LoadError, Loading } from "./course-list";
import { RejectDialog } from "./reject-dialog";

/** The full course and the admin's decision. Course text is always shown as text, never as HTML. */
export function CourseReview({ courseId }: { courseId: number }) {
  const query = useCourse("admin", courseId);

  if (query.isPending) return <Loading />;
  if (query.isError) return <LoadError error={query.error} onRetry={() => query.refetch()} />;
  return <Review course={query.data} />;
}

function Review({ course }: { course: FullCourse }) {
  const t = useTranslations("courses");
  const errorMessage = useCourseError();
  const review = useReviewCourse(course.id);
  const [isRejecting, setIsRejecting] = useState(false);
  const error = review.isError ? errorMessage(review.error) : null;

  return (
    <div className="mt-4 space-y-4 border-t border-line pt-4">
      <p>{course.short_description}</p>
      {course.description && <p className="whitespace-pre-wrap">{course.description}</p>}
      {course.sections.map((section) => (
        <section key={section.id}>
          <h3 className="mb-2 font-semibold">{section.title}</h3>
          <div className="rounded-md border border-line">
            {section.lessons.map((lesson) => (
              <LessonReview key={lesson.id} lesson={lesson} />
            ))}
          </div>
        </section>
      ))}
      {course.quiz ? <QuizReview quiz={course.quiz} /> : <p className={styles.muted}>{t("no_quiz")}</p>}
      <p role="alert" className={styles.errorText}>
        {!isRejecting && error}
      </p>
      <div className="flex flex-wrap gap-2">
        {course.status === "PENDING" && (
          <>
            <button className={styles.primaryButton} disabled={review.isPending} onClick={() => review.mutate({ action: "approve" })}>
              {t("approve")}
            </button>
            <button className={styles.dangerButton} disabled={review.isPending} onClick={() => setIsRejecting(true)}>
              {t("reject")}
            </button>
          </>
        )}
        {course.status === "PUBLISHED" && (
          <button className={styles.dangerButton} disabled={review.isPending} onClick={() => review.mutate({ action: "unpublish" })}>
            {t("unpublish")}
          </button>
        )}
      </div>
      {isRejecting && (
        <RejectDialog
          courseTitle={course.title}
          isPending={review.isPending}
          error={error}
          onReject={(reason) => review.mutate({ action: "reject", reason }, { onSuccess: () => setIsRejecting(false) })}
          onClose={() => setIsRejecting(false)}
        />
      )}
    </div>
  );
}

function Code({ children }: { children: string }) {
  return <pre className={styles.code}>{children}</pre>;
}

function LessonReview({ lesson }: { lesson: CourseLesson }) {
  const t = useTranslations("courses");
  return (
    <details className="border-b border-line last:border-b-0">
      <summary className={`${styles.focus} cursor-pointer rounded-sm px-3 py-2 hover:text-brand`}>
        {lesson.title} <span className={styles.muted}>({t(`lesson_type.${lesson.type}`)})</span>
      </summary>
      <div className="space-y-2 px-3 pt-1 pb-4">
        {lesson.video_url && /^https:\/\//.test(lesson.video_url) && (
          <a href={lesson.video_url} target="_blank" rel="noreferrer" className={`${styles.link} break-all`}>
            {lesson.video_url}
          </a>
        )}
        {lesson.content && <p className="whitespace-pre-wrap">{lesson.content}</p>}
        {lesson.challenge && (
          <>
            <p className="text-sm font-medium">{t("starter_code")}</p>
            <Code>{lesson.challenge.starter_code}</Code>
            <p className="text-sm font-medium">{t("solution_code")}</p>
            <Code>{lesson.challenge.solution_code}</Code>
            <p className="text-sm font-medium">{t("tests")}</p>
            <ul className="list-disc pl-5 text-sm">
              {lesson.challenge.tests.map((test) => (
                <li key={test.id}>
                  {test.name}: <code className="break-all">{test.code}</code>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  );
}

function QuizReview({ quiz }: { quiz: CourseQuiz }) {
  const t = useTranslations("courses");
  return (
    <details>
      <summary className={`${styles.focus} cursor-pointer rounded-sm font-semibold hover:text-brand`}>
        {t("quiz", { title: quiz.title, count: quiz.questions.length, score: quiz.pass_score })}
      </summary>
      <ol className="list-decimal space-y-3 py-2 pl-6">
        {quiz.questions.map((question) => (
          <li key={question.id}>
            <p className="whitespace-pre-wrap">{question.question_text}</p>
            <ul className="text-sm">
              {question.options.map((option) => (
                <li key={option.id} className={option.is_correct ? "font-semibold text-success" : "text-muted"}>
                  {option.option_text} {option.is_correct && `(${t("correct")})`}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </details>
  );
}
