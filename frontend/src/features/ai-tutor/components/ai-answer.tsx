"use client";

import { useTranslations } from "next-intl";
import { code, secondaryButton } from "../styles";
import type { AiMessage } from "../types";

type Props = { message: AiMessage; onOpenFix?: (message: AiMessage) => void };

/** AI text is shown as text, never as HTML. */
export function AiAnswer({ message, onOpenFix }: Props) {
  const t = useTranslations("ai-tutor");
  return (
    <article className="grid gap-2">
      {message.question && (
        <p className="ml-8 w-fit max-w-full justify-self-end rounded-lg rounded-br-none bg-brand-soft px-3 py-2 text-sm break-words whitespace-pre-wrap">
          {message.question}
        </p>
      )}
      <div className="space-y-2 rounded-lg rounded-tl-none border border-line bg-background px-3 py-2">
        <h3 className="text-sm font-semibold text-brand">
          {message.type === "HINT" ? t("hint_level", { level: message.hint_level ?? 1 }) : t(`type.${message.type}`)}
        </h3>
        {message.answer && <p className="break-words whitespace-pre-wrap">{message.answer}</p>}
        {message.changes && <Changes changes={message.changes} />}
        {message.fixed_code &&
          (onOpenFix ? (
            <button type="button" className={secondaryButton} onClick={() => onOpenFix(message)}>
              {t("show_fix")}
            </button>
          ) : (
            <pre className={code}>{message.fixed_code}</pre>
          ))}
      </div>
    </article>
  );
}

export function Changes({ changes }: { changes: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {changes.map((change, index) => (
        <li key={index} className="break-words">
          {change}
        </li>
      ))}
    </ul>
  );
}
