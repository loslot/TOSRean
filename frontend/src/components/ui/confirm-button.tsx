"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { useApiError } from "@/lib/hooks";
import { Dialog } from "./dialog";
import { dangerButton, errorText, primaryButton, secondaryButton } from "./styles";

type Props = {
  label: string;
  title: string;
  danger?: boolean;
  className?: string;
  /** More text or fields above the buttons. */
  children?: ReactNode;
  onConfirm: () => Promise<unknown>;
};

/** Asks before it acts, and stays open with the reason when the server refuses. */
export function ConfirmButton({ label, title, danger = false, className = secondaryButton, children, onConfirm }: Props) {
  const t = useTranslations("common");
  const errorMessage = useApiError();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setIsPending(true);
    setError(null);
    try {
      await onConfirm();
      setIsOpen(false);
    } catch (reason) {
      setError(errorMessage(reason));
    }
    setIsPending(false);
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setError(null);
          setIsOpen(true);
        }}
      >
        {label}
      </button>
      {isOpen && (
        <Dialog title={title} onClose={() => setIsOpen(false)}>
          {children}
          <p role="alert" className={`${errorText} my-3`}>
            {error}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className={secondaryButton} onClick={() => setIsOpen(false)}>
              {t("cancel")}
            </button>
            <button type="button" className={danger ? dangerButton : primaryButton} disabled={isPending} onClick={confirm}>
              {label}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
