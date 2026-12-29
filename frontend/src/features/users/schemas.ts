import { z } from "zod";

/** Messages are keys of common.errors. */
const fullName = z.string().trim().min(1, "required").max(150, "too_long");
const phone = z.string().trim().max(20, "too_long");

export const profileSchema = z.object({
  full_name: fullName,
  phone_number: phone,
  bio: z.string().trim().max(1000, "too_long"),
  locale: z.enum(["km", "en"]),
});
