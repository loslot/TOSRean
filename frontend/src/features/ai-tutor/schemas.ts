import { z } from "zod";

export const questionSchema = z.string().trim().min(1).max(1000);
