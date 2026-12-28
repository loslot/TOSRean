"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as api from "../api";

/** Another user sees other data, so everything that was loaded is dropped. */
function useSession<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      client.clear();
      router.push("/");
    },
  });
}

export const useLogin = () => useSession(api.login);
export const useRegister = () => useSession(api.register);
export const useLogout = () => useSession<void>(api.logout);
