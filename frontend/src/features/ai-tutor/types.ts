export type AiMessageType = "ASK" | "HINT" | "FIX" | "FEEDBACK";
export type CodeLanguage = "javascript" | "python" | "html";

export type AiUsage = { used_today: number; daily_limit: number; locked_by_quiz: boolean };

export type AiMessage = {
  id: number;
  type: AiMessageType;
  lesson_id: number | null;
  challenge_id: number | null;
  hint_level: number | null;
  question: string | null;
  answer: string | null;
  fixed_code: string | null;
  changes: string[] | null;
  created_at: string;
};

/** What is open next to the panel. In the free playground there is no lesson and no challenge. */
export type AiContext = {
  lessonId?: number;
  challengeId?: number;
  language?: CodeLanguage;
  code: string;
  /** The last error or failed test, as text. */
  error?: string;
};
