import { z } from "zod";

/** Messages are keys of common.errors. */
const fullName = z.string().trim().min(1, "required").max(150, "too_long");
const phone = z.string().trim().max(20, "too_long");
const password = z.string().min(8, "password_short").max(72, "too_long");

export const profileSchema = z.object({
  full_name: fullName,
  phone_number: phone,
  bio: z.string().trim().max(1000, "too_long"),
  locale: z.enum(["km", "en"]),
});

export const createUserSchema = z.object({
  full_name: fullName,
  email: z.string().trim().min(1, "required").pipe(z.email("email")),
  role: z.enum(["INSTRUCTOR", "ADMIN"]),
  password,
});

export const resetPasswordSchema = z.object({ password });
