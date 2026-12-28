import { z } from "zod";

/** Messages are keys of common.errors. */
export const paymentSchema = z.object({ bank_reference: z.string().trim().min(1, "required").max(50, "too_long") });

export const PAYMENT_STATUSES = ["PENDING", "CONFIRMED", "REJECTED"] as const;
