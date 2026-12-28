"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { card, errorText, secondaryButton } from "@/components/ui/styles";
import { AiPanel } from "@/features/ai-tutor";
import { LessonContent } from "@/features/lessons";
import { CodeRunner, type RunResult } from "@/features/playground";
import { useApiError } from "@/lib/hooks";
import { formatDate } from "@/lib/utils";
import { isSample } from "../api";
import { useSubmissions, useSubmitCode } from "../hooks/use-learning";
import type { LearningLesson } from "../types";

type Props = { courseId: number; lesson: LearningLesson; challenge: NonNullable<LearningLesson["challenge"]> };

/** The task, the editor and the AI tutor. Check sends the result, and passing all tests completes the lesson. */
export function CodeLesson({ courseId, lesson, challenge }: Props) {
  const t = useTranslations("learning");
  const errorMessage = useApiError();
  const submit = useSubmitCode(courseId, lesson.id);
  const submissions = useSubmissions(courseId, lesson.id);
  const [code, setCode] = useState(lesson.last_code ?? challenge.starter_code);
  const [result, setResult] = useState<RunResult | null>(null);

  const total = challenge.tests.length;
  const passed = result?.results.filter((test) => test.pass).length ?? 0;
  const failedTest = result?.results.find((test) => !test.pass);
  const hasPassed = total > 0 && passed === total;
  // The server decides if a fix is allowed, from the checks that were sent to it.
  const hasFailed = submissions.data?.some((submission) => !submission.is_passed) ?? false;

  function handleResult(answer: RunResult, isCheck: boolean) {
    setResult(answer);
    if (isCheck) submit.mutate({ code, passed_tests: answer.results.filter((test) => test.pass).length });
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0 space-y-6">
        <LessonContent lesson={lesson} />
        <div className={`${card} space-y-4`}>
          <CodeRunner language={challenge.language} code={code} onChange={setCode} tests={challenge.tests} onResult={handleResult}>
            <button type="button" className={secondaryButton} onClick={() => setCode(challenge.starter_code)}>
              {t("start_again")}
            </button>
          </CodeRunner>
          {hasPassed && (
            <p role="status" className="rounded-md bg-success-soft px-4 py-3 font-medium text-success">
              {t("passed")}
            </p>
          )}
          <p role="alert" className={errorText}>
            {submit.isError && errorMessage(submit.error)}
          </p>
        </div>
        <Submissions courseId={courseId} lessonId={lesson.id} />
      </div>
      {/* Sample challenges do not exist on the server, so only questions about the code work. */}
      <AiPanel
        lessonId={isSample ? undefined : lesson.id}
        challengeId={isSample ? undefined : challenge.id}
        language={challenge.language}
        code={code}
        error={result?.error ?? (failedTest && `${failedTest.name}${failedTest.error ? `: ${failedTest.error}` : ""}`)}
        hasFailed={hasFailed}
        hasPassed={hasPassed}
        onUseCode={setCode}
      />
    </div>
  );
}

function Submissions({ courseId, lessonId }: { courseId: number; lessonId: number }) {
  const t = useTranslations("learning");
  const locale = useLocale();
  const { data } = useSubmissions(courseId, lessonId);
  if (!data?.length) return null;
  return (
    <details>
      <summary className="cursor-pointer text-sm font-medium">{t("submissions", { count: data.length })}</summary>
      <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-surface text-sm">
        {data.map((submission) => (
          <li key={submission.id} className="flex justify-between gap-3 px-3 py-2">
            <span className={submission.is_passed ? "text-success" : ""}>
              {t("tests_passed", { passed: submission.passed_tests, total: submission.total_tests })}
            </span>
            <span className="text-muted">{formatDate(submission.submitted_at, locale)}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
