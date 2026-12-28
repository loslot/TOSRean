"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { UserFilters, UserRole, UserStatus } from "../types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: api.getMe });
export const useUpdateMe = () => useSend("me", api.updateMe);

export const useUsers = (filters: UserFilters) =>
  useQuery({ queryKey: ["users", filters], queryFn: () => api.getUsers(filters), placeholderData: keepPreviousData });
export const useCreateUser = () => useSend("users", api.createUser);
export const useUpdateUser = (id: number) =>
  useSend("users", (input: { role?: UserRole; status?: UserStatus }) => api.updateUser(id, input));
