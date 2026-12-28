"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import type { AiAction } from "../api";
import { useAiAction, useAiError, useAiMessages, useAiUsage } from "../hooks/use-ai-tutor";
import { questionSchema } from "../schemas";
import * as styles from "../styles";
import type { AiContext, AiMessage } from "../types";
import { AiAnswer } from "./ai-answer";
import { FixDialog } from "./fix-dialog";
import { HintButton } from "./hint-button";
import { UsageCounter } from "./usage-counter";

const notice = "rounded-md bg-warning-soft px-3 py-2 text-sm text-warning";

type Props = AiContext & {
  /** True after the student sent code that failed. The server checks it again. */
  hasFailed?: boolean;
  /** True after the student sent code that passed all tests. */
  hasPassed?: boolean;
  /** Puts the fixed code in the editor. Run the tests again after it. */
  onUseCode?: (code: string) => void;
};

/** Hint, fix and feedback appear only when challengeId is set. */
export function AiPanel({ hasFailed = false, hasPassed = false, onUseCode, ...context }: Props) {
  const t = useTranslations("ai-tutor");
  const questionId = useId();
  const errorMessage = useAiError();
  const usage = useAiUsage();
  const messages = useAiMessages(context.lessonId, context.challengeId);
  const action = useAiAction(context);
  const [question, setQuestion] = useState("");
  const [fix, setFix] = useState<AiMessage | null>(null);

  if (usage.error instanceof ApiError && usage.error.status === 401) {
    return (
      <Panel>
        <p>
          <Link href="/login" className={styles.link}>
            {t("login")}
          </Link>
        </p>
      </Panel>
    );
  }

  const isLocked = usage.data?.locked_by_quiz ?? false;
  const isLimitReached = !!usage.data && usage.data.used_today >= usage.data.daily_limit;
  const isDisabled = action.isPending || !usage.data || isLocked || isLimitReached;
  const parsed = questionSchema.safeParse(question);

  function run(input: AiAction) {
    action.mutate(input, {
      onSuccess: (reply) => {
        if (input.type === "ask") setQuestion("");
        if (reply.fixed_code) setFix(reply);
      },
    });
  }

  function ask(event: FormEvent) {
    event.preventDefault();
    if (parsed.success) run({ type: "ask", question: parsed.data });
  }

  return (
    <Panel counter={<UsageCounter />}>
      {isLocked && <p role="status" className={notice}>{t("errors.AI_LOCKED")}</p>}
      {isLimitReached && (
        <p role="status" className={notice}>
          {t("errors.AI_LIMIT")}{" "}
          <Link href="/plans" className={styles.link}>
            {t("see_plans")}
          </Link>
        </p>
      )}
      {context.challengeId !== undefined && (
        <div className="flex flex-wrap gap-2">
          <HintButton disabled={isDisabled} onClick={() => run({ type: "hint" })} />
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={isDisabled || !context.code.trim() || !hasFailed}
            onClick={() => run({ type: "fix" })}
          >
            {t("get_fix")}
          </button>
          {hasPassed && (
            <button type="button" className={styles.secondaryButton} disabled={isDisabled} onClick={() => run({ type: "feedback" })}>
              {t("get_feedback")}
            </button>
          )}
          {!hasPassed && !hasFailed && <p className={`${styles.muted} w-full`}>{t("errors.AI_FIX_LOCKED")}</p>}
        </div>
      )}
      <form onSubmit={ask} className="space-y-2">
        <label htmlFor={questionId} className="block text-sm font-medium">
          {t("question")}
        </label>
        <textarea
          id={questionId}
          rows={3}
          maxLength={1000}
          className={styles.input}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button className={styles.primaryButton} disabled={isDisabled || !parsed.success}>
          {t("ask")}
        </button>
      </form>
      <div aria-live="polite" className="space-y-3">
        {action.isPending && <p className="text-sm text-muted motion-safe:animate-pulse">{t("thinking")}</p>}
        {action.isError && <p className={styles.errorText}>{errorMessage(action.error)}</p>}
        {usage.isError && <p className={styles.errorText}>{errorMessage(usage.error)}</p>}
        {messages.data?.map((message) => (
          <AiAnswer key={message.id} message={message} onOpenFix={onUseCode && setFix} />
        ))}
      </div>
      <div className="border-t border-line pt-3 text-xs text-muted">
        <p>{t("warning")}</p>
        <p>{t("privacy")}</p>
      </div>
      {fix?.fixed_code && (
        <FixDialog
          fixedCode={fix.fixed_code}
          changes={fix.changes ?? []}
          onClose={() => setFix(null)}
          onUse={() => {
            onUseCode?.(fix.fixed_code!);
            setFix(null);
          }}
        />
      )}
    </Panel>
  );
}

function Panel({ counter, children }: { counter?: ReactNode; children: ReactNode }) {
  const t = useTranslations("ai-tutor");
  return (
    <section aria-label={t("title")} className="space-y-4 rounded-lg border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t("title")}</h2>
        {counter}
      </div>
      {children}
    </section>
  );
}
