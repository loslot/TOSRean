"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { ApiError } from "./api-client";

/** Turns an API error into a translated sentence. */
export function useApiError() {
  const t = useTranslations("common.errors");
  return (error: unknown): string => {
    const key = error instanceof ApiError ? `http_${error.status}` : "unknown";
    return t.has(key) ? t(key) : t("unknown");
  };
}

/** A mutation that loads the queries starting with `key` again when it succeeds. */
export function useSend<T = void, R = unknown>(key: string, mutationFn: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: [key] }) });
}

const noSubscribe = () => () => {};

/** False on the server and during the first render, for things that exist only in the browser. */
export const useIsBrowser = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
