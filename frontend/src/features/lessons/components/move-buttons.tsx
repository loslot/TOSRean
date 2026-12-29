"use client";

import { useTranslations } from "next-intl";
import { focus } from "@/components/ui/styles";

export const smallButton = `min-h-9 min-w-9 rounded-md px-2 text-sm text-muted transition-colors hover:bg-brand-soft hover:text-foreground disabled:opacity-40 ${focus}`;

/** Position 1 is the first place, index 0. */
type Props = { title: string; index: number; count: number; disabled: boolean; onMove: (position: number) => void };

export function MoveButtons({ title, index, count, disabled, onMove }: Props) {
  const t = useTranslations("lessons");
  return (
    <>
      <button type="button" className={smallButton} disabled={index === 0 || disabled} aria-label={t("move_up", { title })} onClick={() => onMove(index)}>
        ↑
      </button>
      <button
        type="button"
        className={smallButton}
        disabled={index === count - 1 || disabled}
        aria-label={t("move_down", { title })}
        onClick={() => onMove(index + 2)}
      >
        ↓
      </button>
    </>
  );
}
