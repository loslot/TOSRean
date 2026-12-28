"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type FormEvent } from "react";
import { rejectSchema } from "../schemas";
import * as styles from "../styles";
import { Dialog } from "./dialog";

type Props = {
  courseTitle: string;
  isPending: boolean;
  error: string | null;
  onReject: (reason: string) => void;
  onClose: () => void;
};

export function RejectDialog({ courseTitle, isPending, error, onReject, onClose }: Props) {
  const t = useTranslations("courses");
  const id = useId();
  const [reason, setReason] = useState("");
  const [invalid, setInvalid] = useState<string | null>(null);
  const message = invalid ? t(invalid) : error;

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = rejectSchema.safeParse(reason);
    setInvalid(result.success ? null : result.error.issues[0].message);
    if (result.success) onReject(result.data);
  }

  return (
    <Dialog title={t("reject_title", { title: courseTitle })} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor={id} className="mb-1 block text-sm font-medium">
            {t("reject_reason")}
          </label>
          <textarea
            id={id}
            rows={4}
            className={styles.input}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            aria-invalid={!!message}
            aria-describedby={`${id}-error`}
          />
          <p id={`${id}-error`} role="alert" className={styles.errorText}>
            {message}
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            {t("cancel")}
          </button>
          <button className={styles.dangerButton} disabled={isPending}>
            {t("reject")}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
