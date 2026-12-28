"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Empty, QueryView, SampleNotice, Tabs } from "@/components/ui/states";
import { card, page, primaryButton, secondaryButton, title } from "@/components/ui/styles";
import { MyCertificates } from "@/features/certificates";
import { CourseCover } from "@/features/courses";
import { isSample } from "../api";
import { useEnrollments } from "../hooks/use-learning";
import { ENROLLMENT_STATUSES } from "../schemas";
import type { EnrollmentStatus } from "../types";
import { ProgressBar } from "./progress-bar";

export function MyCoursesPage() {
  const t = useTranslations("learning");
  const [status, setStatus] = useState<EnrollmentStatus>("ACTIVE");
  const enrollments = useEnrollments(status);

  return (
    <main className={page}>
      <SampleNotice show={isSample} />
      <h1 className={title}>{t("my_courses")}</h1>
      <Tabs
        label={t("filter")}
        value={status}
        options={ENROLLMENT_STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
        onChange={setStatus}
      />
      <QueryView query={enrollments}>
        {(data) =>
          data.length === 0 ? (
            <Empty>
              <p className="mb-4">{t(`empty.${status}`)}</p>
              <Link href="/courses" className={secondaryButton}>
                {t("browse")}
              </Link>
            </Empty>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {data.map(({ id, course, progress_percent }) => (
                <li key={id} className={`${card} flex flex-col gap-4 sm:flex-row`}>
                  <CourseCover url={course.thumbnail_url} className="w-full sm:w-36 sm:self-start" />
                  <div className="min-w-0 flex-1 space-y-3">
                    <h2 className="font-semibold break-words">{course.title}</h2>
                    <ProgressBar percent={progress_percent} />
                    <Link href={`/learn/${course.id}`} className={status === "ACTIVE" ? primaryButton : secondaryButton}>
                      {status === "ACTIVE" ? t("continue") : t("review")}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </QueryView>
      <MyCertificates />
    </main>
  );
}
