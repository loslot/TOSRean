"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import * as api from "../api";

/** Null for guests. */
export const useSession = () => useQuery({ queryKey: ["session"], queryFn: api.getSession });

/** Another user sees other data, so everything that was loaded is dropped. */
export function useLogout() {
  const client = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      // Unlike clear(), this also updates what is on the screen, such as the header.
      void client.resetQueries();
      router.push("/");
    },
  });
}
