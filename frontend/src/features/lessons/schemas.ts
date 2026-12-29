import { z } from "zod";
import { youtubeId } from "@/lib/utils";

const title = z.string().trim().min(1, "required").max(200, "too_long");

/** Messages are keys of common.errors. */
export const sectionSchema = z.object({ title });

/** A lesson is always a YouTube video. */
export const lessonSchema = z.object({
  title,
  video_url: z.string().trim().refine((link) => youtubeId(link) !== null, "youtube"),
  duration_minutes: z.string().trim().regex(/^\d{0,3}$/, "number"),
  content: z.string().trim().max(10000, "too_long"),
  is_preview: z.boolean(),
});

export type LessonFormValues = z.input<typeof lessonSchema>;
export type LessonFormResult = z.output<typeof lessonSchema>;

export const lessonBody = ({ duration_minutes, content, ...lesson }: LessonFormResult) => ({
  ...lesson,
  type: "VIDEO",
  content: content || null,
  duration_minutes: duration_minutes ? Number(duration_minutes) : null,
});
