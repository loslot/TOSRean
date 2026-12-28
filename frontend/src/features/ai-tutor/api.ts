import { apiFetch, type Paginated } from "@/lib/api-client";
import type { AiContext, AiMessage, AiUsage } from "./types";

export type AiAction = { type: "ask"; question: string } | { type: "hint" | "fix" | "feedback" };
export type AiReply = AiMessage & Pick<AiUsage, "used_today" | "daily_limit">;

export function getUsage() {
  return apiFetch<{ data: AiUsage }>("/ai/usage").then((r) => r.data);
}

export function getMessages({ lessonId, challengeId }: Pick<AiContext, "lessonId" | "challengeId">) {
  const params = new URLSearchParams();
  if (challengeId) params.set("challenge_id", String(challengeId));
  else if (lessonId) params.set("lesson_id", String(lessonId));
  return apiFetch<Paginated<AiMessage>>(`/ai/messages?${params}`).then((r) => r.data);
}

export function sendAction(action: AiAction, context: AiContext) {
  const { lessonId, challengeId, language, code } = context;
  const error = context.error?.slice(0, 2000);
  const body =
    action.type === "ask"
      ? { question: action.question, code, language, lesson_id: lessonId, challenge_id: challengeId }
      : action.type === "feedback"
        ? { challenge_id: challengeId, code }
        : { challenge_id: challengeId, code, error };
  return apiFetch<{ data: AiReply }>(`/ai/${action.type}`, { method: "POST", body }).then((r) => r.data);
}
