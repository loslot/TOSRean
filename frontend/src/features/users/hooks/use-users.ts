"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { UserFilters, UserRole, UserStatus } from "../types";

export const useMe = () => useQuery({ queryKey: ["me"], queryFn: api.getMe });

/** The header shows the name from the "session" query, so that is loaded again too. */
export function useUpdateMe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.updateMe,
    onSuccess: () => Promise.all([client.invalidateQueries({ queryKey: ["me"] }), client.invalidateQueries({ queryKey: ["session"] })]),
  });
}

export const useUsers = (filters: UserFilters) =>
  useQuery({ queryKey: ["users", filters], queryFn: () => api.getUsers(filters), placeholderData: keepPreviousData });
export const useUpdateUser = (id: number) =>
  useSend("users", (input: { role?: UserRole; status?: UserStatus }) => api.updateUser(id, input));
