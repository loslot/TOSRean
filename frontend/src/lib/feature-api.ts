import { ApiError, apiFetch, type Paginated } from "./api-client";

type Method = "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * The API of one feature. While its backend is not finished, reads give sample data and
 * writes are refused, so nobody thinks something was saved.
 * When the backend is ready: change `isReady` to true in the api.ts of the feature and delete its sample.ts.
 */
export function featureApi(isReady: boolean) {
  return {
    isSample: !isReady,
    get<T>(path: string, sample: () => T): Promise<T> {
      if (!isReady) return Promise.resolve().then(sample);
      return apiFetch<{ data: T }>(path).then((response) => response.data);
    },
    getPage<T>(path: string, sample: () => T[]): Promise<Paginated<T>> {
      if (isReady) return apiFetch<Paginated<T>>(path);
      return Promise.resolve().then(() => {
        const data = sample();
        return { data, meta: { current_page: 1, last_page: 1, total: data.length } };
      });
    },
    send<T = unknown>(method: Method, path: string, body?: unknown): Promise<T> {
      if (!isReady) return Promise.reject(new ApiError(501, "Not implemented"));
      return apiFetch<{ data: T }>(path, { method, body }).then((response) => response?.data);
    },
  };
}

/** "?a=1&b=2", without empty values. */
export function queryString(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value));
  return params.size ? `?${params}` : "";
}
