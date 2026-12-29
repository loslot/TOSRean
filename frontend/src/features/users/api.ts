import type { z } from "zod";
import { apiFetch, type Paginated } from "@/lib/api-client";
import { queryString } from "@/lib/feature-api";
import type { profileSchema } from "./schemas";
import type { Me, User, UserFilters, UserRole, UserStatus } from "./types";

type One<T> = { data: T };

export const getMe = () => apiFetch<One<Me>>("/users/me").then((response) => response.data);
export const updateMe = (body: z.output<typeof profileSchema>) => apiFetch<One<Me>>("/users/me", { method: "PATCH", body });

export const getUsers = (filters: UserFilters) => apiFetch<Paginated<User>>(`/admin/users${queryString(filters)}`);
export const updateUser = (id: number, body: { role?: UserRole; status?: UserStatus }) =>
  apiFetch<One<User>>(`/admin/users/${id}`, { method: "PATCH", body });
