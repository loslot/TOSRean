import { z } from "zod";

/** Messages are keys of common.errors. */
const email = z.string().trim().min(1, "required").pipe(z.email("email"));
const newPassword = z.string().min(8, "password_short").max(72, "too_long");
const isSame = (values: { password: string; password_confirmation: string }) => values.password === values.password_confirmation;
const notSame = { message: "password_different", path: ["password_confirmation"] };

export const loginSchema = z.object({ email, password: z.string().min(1, "required") });

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(1, "required").max(150, "too_long"),
    email,
    phone_number: z.string().trim().max(20, "too_long"),
    password: newPassword,
    password_confirmation: z.string().min(1, "required"),
    is_adult_confirmed: z.boolean().refine((value) => value, "adult"),
  })
  .refine(isSame, notSame);

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "required"),
    password: newPassword,
    password_confirmation: z.string().min(1, "required"),
  })
  .refine(isSame, notSame);
