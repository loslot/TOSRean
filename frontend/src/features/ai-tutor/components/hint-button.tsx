"use client";

import { useTranslations } from "next-intl";
import { secondaryButton } from "../styles";

type Props = { disabled: boolean; onClick: () => void };

export function HintButton({ disabled, onClick }: Props) {
  const t = useTranslations("ai-tutor");
  return (
    <button type="button" className={secondaryButton} disabled={disabled} onClick={onClick}>
      {t("get_hint")}
    </button>
  );
}
