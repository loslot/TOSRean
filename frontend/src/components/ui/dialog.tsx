"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { dialog } from "./styles";

type Props = { title: string; onClose: () => void; wide?: boolean; children: ReactNode };

/** Render it to open it. The browser handles focus and the Escape key. */
export function Dialog({ title, onClose, wide = false, children }: Props) {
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
      className={`${dialog} ${wide ? "max-w-2xl" : "max-w-lg"}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
