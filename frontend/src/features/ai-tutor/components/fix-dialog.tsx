"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef } from "react";
import { code, dialog, muted, primaryButton, secondaryButton } from "../styles";
import { Changes } from "./ai-answer";

type Props = { fixedCode: string; changes: string[]; onUse: () => void; onClose: () => void };

/** The code goes into the editor only when the student presses "Use this code". */
export function FixDialog({ fixedCode, changes, onUse, onClose }: Props) {
  const t = useTranslations("ai-tutor");
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = ref.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`${dialog} max-w-2xl`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="space-y-4">
        <h2 id={titleId} className="text-lg font-semibold">
          {t("fix_title")}
        </h2>
        <Changes changes={changes} />
        <pre className={code}>{fixedCode}</pre>
        <p className={muted}>{t("warning")}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={secondaryButton} onClick={onClose}>
            {t("close")}
          </button>
          <button type="button" className={primaryButton} onClick={onUse}>
            {t("use_code")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
