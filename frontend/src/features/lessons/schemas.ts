import { z } from "zod";
import { youtubeId } from "@/lib/utils";

/** Messages are keys of common.errors. */
export const sectionSchema = z.object({ title: z.string().trim().min(1, "required").max(200, "too_long") });

const code = z.string().max(20 * 1024, "too_long");

const base = {
  title: z.string().trim().min(1, "required").max(200, "too_long"),
  duration_minutes: z.string().trim().regex(/^\d{0,3}$/, "number"),
  is_preview: z.boolean(),
  content: z.string().trim(),
};

/** All fields stay in the form when the type changes. Only the fields of the chosen type are checked and sent. */
export const lessonSchema = z
  .object({
    ...base,
    type: z.enum(["VIDEO", "TEXT", "CODE"]),
    video_url: z.string().trim(),
    challenge: z.object({
      language: z.enum(["javascript", "python", "html"]),
      starter_code: code,
      solution_code: code,
      tests: z.array(z.object({ name: z.string().trim(), code: z.string().trim() })),
    }),
  })
  .superRefine((lesson, context) => {
    const issue = (path: (string | number)[], message: string) => context.addIssue({ code: "custom", path, message });
    if (lesson.type === "VIDEO" && !youtubeId(lesson.video_url)) issue(["video_url"], "youtube");
    if (lesson.type !== "VIDEO" && !lesson.content) issue(["content"], "required");
    if (lesson.type !== "CODE") return;
    if (!lesson.challenge.solution_code.trim()) issue(["challenge", "solution_code"], "required");
    lesson.challenge.tests.forEach((test, index) => {
      if (!test.name) issue(["challenge", "tests", index, "name"], "required");
      else if (test.name.length > 150) issue(["challenge", "tests", index, "name"], "too_long");
      if (!test.code) issue(["challenge", "tests", index, "code"], "required");
      else if (test.code.length > 500) issue(["challenge", "tests", index, "code"], "too_long");
    });
  });

export type LessonFormValues = z.input<typeof lessonSchema>;
export type LessonFormResult = z.output<typeof lessonSchema>;

/** The request body: only what belongs to the chosen type. */
export function lessonBody({ type, challenge, video_url, duration_minutes, content, ...lesson }: LessonFormResult) {
  return {
    ...lesson,
    type,
    content: content || null,
    duration_minutes: duration_minutes ? Number(duration_minutes) : null,
    video_url: type === "VIDEO" ? video_url : null,
    ...(type === "CODE" ? challenge : {}),
  };
}

export const MAX_TESTS = 10;
