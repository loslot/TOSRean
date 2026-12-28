import { z } from "zod";

/** Messages are translation keys in courses.json. */
export const courseSchema = z.object({
  title: z.string().trim().min(1, "errors.required").max(200, "errors.too_long"),
  category_id: z.coerce.number().int().min(1, "errors.required"),
  short_description: z.string().trim().min(1, "errors.required").max(300, "errors.too_long"),
  description: z.string().trim().max(10000, "errors.too_long"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  language: z.enum(["km", "en"]),
});

export type CourseFormValues = z.input<typeof courseSchema>;
export type CourseInput = z.output<typeof courseSchema>;

export const rejectSchema = z.string().trim().min(1, "errors.required").max(500, "errors.too_long");

export const THUMBNAIL_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const THUMBNAIL_MAX_BYTES = 2 * 1024 * 1024;
