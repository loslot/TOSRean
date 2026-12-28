import { featureApi } from "@/lib/feature-api";
import type { z } from "zod";
import type { changePasswordSchema, loginSchema, registerSchema } from "./schemas";

/** Change to true when backend/app/Features/Auth is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const login = (input: z.output<typeof loginSchema>) => api.send("POST", "/auth/login", input);
export const register = (input: z.output<typeof registerSchema>) => api.send("POST", "/auth/register", input);
export const logout = () => api.send("POST", "/auth/logout");
export const changePassword = (input: z.output<typeof changePasswordSchema>) => api.send("POST", "/auth/change-password", input);
