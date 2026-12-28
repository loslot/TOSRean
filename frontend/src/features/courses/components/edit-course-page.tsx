"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useCourse, useCourseError, useDeleteCourse, useSubmitCourse, useUpdateCourse } from "../hooks/use-courses";
import * as styles from "../styles";
import type { FullCourse } from "../types";
import { CourseForm } from "./course-form";
import { LoadError, Loading } from "./course-list";
import { CourseStatusBadge } from "./course-status-badge";
import { Dialog } from "./dialog";
import { ThumbnailField } from "./thumbnail-field";

export function EditCoursePage({ courseId }: { courseId: number }) {
  const t = useTranslations("courses");
  const query = useCourse("instructor", courseId);

  return (
    <main className={styles.page}>
      <Link href="/instructor/courses" className={`${styles.link} mb-2 inline-block text-sm`}>
        {t("back")}
      </Link>
      {query.isPending ? (
        <Loading />
      ) : query.isError ? (
        <LoadError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <Editor course={query.data} />
      )}
    </main>
  );
}

function Editor({ course }: { course: FullCourse }) {
  const t = useTranslations("courses");
  const router = useRouter();
  const errorMessage = useCourseError();
  const update = useUpdateCourse(course.id);
  const submit = useSubmitCourse(course.id);
  const remove = useDeleteCourse(course.id);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isLocked = course.status === "PENDING";
  const canSubmit = course.status === "DRAFT" || course.status === "REJECTED";

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className={`${styles.title} min-w-0 break-words`}>{course.title}</h1>
        <CourseStatusBadge status={course.status} />
      </div>
      {isLocked && <p className="rounded-md bg-warning-soft px-4 py-3 text-sm text-warning">{t("pending_help")}</p>}
      {course.status === "REJECTED" && course.rejection_reason && (
        <p className="rounded-md bg-danger-soft px-4 py-3 text-sm whitespace-pre-wrap text-danger">
          {t("rejected_because", { reason: course.rejection_reason })}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section className={styles.card}>
          <CourseForm course={course} disabled={isLocked} submitLabel={t("save")} onSave={(input) => update.mutateAsync(input)} />
          <p role="status" className="mt-2 text-sm text-success">
            {update.isSuccess && t("saved")}
          </p>
        </section>
        <div className="space-y-6">
          <ThumbnailField course={course} disabled={isLocked} />
          <nav aria-label={t("content")} className={`${styles.card} flex flex-col gap-2`}>
            <h2 className="mb-1 font-semibold">{t("content")}</h2>
            <Link href={`/instructor/courses/${course.id}/lessons`} className={styles.secondaryButton}>
              {t("edit_lessons", { count: course.lessons_count })}
            </Link>
            <Link href={`/instructor/courses/${course.id}/quiz`} className={styles.secondaryButton}>
              {t("edit_quiz")}
            </Link>
          </nav>
          {canSubmit && (
            <section className={`${styles.card} space-y-3`}>
              <h2 className="font-semibold">{t("submit_title")}</h2>
              <p className={styles.muted}>{course.lessons_count === 0 ? t("errors.COURSE_NO_LESSONS") : t("submit_help")}</p>
              <button
                className={`${styles.primaryButton} w-full`}
                disabled={course.lessons_count === 0 || submit.isPending}
                onClick={() => submit.mutate()}
              >
                {t("submit")}
              </button>
              <p role="alert" className={styles.errorText}>
                {submit.isError && errorMessage(submit.error)}
              </p>
            </section>
          )}
          <section className={`${styles.card} space-y-3`}>
            <h2 className="font-semibold">{t("delete_title")}</h2>
            <p className={styles.muted}>{course.students_count > 0 ? t("errors.COURSE_HAS_STUDENTS") : t("delete_help")}</p>
            <button
              className={`${styles.dangerButton} w-full`}
              disabled={course.students_count > 0}
              onClick={() => setConfirmDelete(true)}
            >
              {t("delete")}
            </button>
          </section>
        </div>
      </div>
      {confirmDelete && (
        <Dialog title={t("delete_confirm", { title: course.title })} onClose={() => setConfirmDelete(false)}>
          <p role="alert" className={`${styles.errorText} mb-4`}>
            {remove.isError && errorMessage(remove.error)}
          </p>
          <div className="flex justify-end gap-2">
            <button className={styles.secondaryButton} onClick={() => setConfirmDelete(false)}>
              {t("cancel")}
            </button>
            <button
              className={styles.dangerButton}
              disabled={remove.isPending}
              onClick={() => remove.mutate(undefined, { onSuccess: () => router.push("/instructor/courses") })}
            >
              {t("delete")}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
