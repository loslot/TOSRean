import { z } from "zod";

/** Messages are keys of common.errors. */
export const codeSchema = z.object({
  code: z.string().trim().min(1, "required").max(20, "too_long").regex(/^[\w-]+$/, "certificate_code"),
});
