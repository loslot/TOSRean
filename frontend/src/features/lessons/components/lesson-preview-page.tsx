"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { QueryView, SampleNotice } from "@/components/ui/states";
import { card, link, muted, primaryButton, title } from "@/components/ui/styles";
import { CodeRunner } from "@/features/playground";
import { isSample } from "../api";
import { usePreview } from "../hooks/use-lessons";
import type { StudentLesson } from "../types";
import { LessonContent } from "./lesson-content";

export function LessonPreviewPage({ lessonId }: { lessonId: number }) {
  const t = useTranslations("lessons");
  const lesson = usePreview(lessonId);
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
      <SampleNotice show={isSample} />
      <Link href="/courses" className={`${link} text-sm`}>
        {t("all_courses")}
      </Link>
      <QueryView query={lesson}>
        {(data) => (
          <>
            <div className="space-y-1">
              <p className={muted}>{t("free_preview")}</p>
              <h1 className={title}>{data.title}</h1>
            </div>
            <LessonContent lesson={data} />
            {data.challenge && <PreviewChallenge challenge={data.challenge} />}
            <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <p>{t("preview_end")}</p>
              <Link href="/register" className={primaryButton}>
                {t("register")}
              </Link>
            </div>
          </>
        )}
      </QueryView>
    </main>
  );
}

function PreviewChallenge({ challenge }: { challenge: NonNullable<StudentLesson["challenge"]> }) {
  const [code, setCode] = useState(challenge.starter_code);
  return <CodeRunner language={challenge.language} code={code} onChange={setCode} tests={challenge.tests} />;
}
