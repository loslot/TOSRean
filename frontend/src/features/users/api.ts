import type { z } from "zod";
import { featureApi, queryString } from "@/lib/feature-api";
import { sampleMe, sampleUsers } from "./sample";
import type { createUserSchema, profileSchema } from "./schemas";
import type { Me, User, UserFilters, UserRole, UserStatus } from "./types";

/** Change to true when backend/app/Features/Users is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getMe = () => api.get<Me>("/users/me", sampleMe);
export const updateMe = (input: z.output<typeof profileSchema>) => api.send("PATCH", "/users/me", input);

export const getUsers = (filters: UserFilters) =>
  api.getPage<User>(`/admin/users${queryString(filters)}`, () => sampleUsers(filters));
export const createUser = (input: z.output<typeof createUserSchema>) => api.send("POST", "/admin/users", input);
export const updateUser = (id: number, input: { role?: UserRole; status?: UserStatus }) => api.send("PATCH", `/admin/users/${id}`, input);
export const resetPassword = (id: number, password: string) => api.send("POST", `/admin/users/${id}/reset-password`, { password });
