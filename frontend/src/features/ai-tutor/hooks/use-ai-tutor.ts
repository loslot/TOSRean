"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { ApiError } from "@/lib/api-client";
import { getMessages, getUsage, sendAction, type AiAction } from "../api";
import type { AiContext } from "../types";

export function useAiUsage() {
  return useQuery({ queryKey: ["ai", "usage"], queryFn: getUsage });
}

export function useAiMessages(lessonId?: number, challengeId?: number) {
  return useQuery({
    queryKey: ["ai", "messages", lessonId ?? null, challengeId ?? null],
    queryFn: () => getMessages({ lessonId, challengeId }),
  });
}

export function useAiAction(context: AiContext) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (action: AiAction) => sendAction(action, context),
    // Also after an error: the limit or the quiz lock may have changed.
    onSettled: () => client.invalidateQueries({ queryKey: ["ai"] }),
  });
}

/** Turns an API error into a translated sentence. */
export function useAiError() {
  const t = useTranslations("ai-tutor.errors");
  return (error: unknown): string => {
    if (!(error instanceof ApiError)) return t("unknown");
    if (error.code && t.has(error.code)) return t(error.code);
    const key = `http_${error.status}`;
    return t.has(key) ? t(key) : t("unknown");
  };
}
