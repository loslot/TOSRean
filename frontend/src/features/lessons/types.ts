import type { CodeLanguage, CodeTest } from "@/features/playground";

export type LessonType = "VIDEO" | "TEXT" | "CODE";

/** What students and guests get. It never has the solution. */
export type StudentLesson = {
  id: number;
  title: string;
  type: LessonType;
  content: string | null;
  video_url: string | null;
  duration_minutes: number | null;
  challenge: { id: number; language: CodeLanguage; starter_code: string; tests: CodeTest[] } | null;
};

export type YouTubeVideo = {
  video_id: string;
  title: string;
  channel: string;
  thumbnail_url: string;
  duration_minutes: number;
  can_embed: boolean;
};
