export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** An error answer from the API. `code` is set for expected refusals, for example AI_LIMIT. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code: string | null = null,
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; total: number };
};

type Options = { method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"; body?: unknown };

function csrfToken(): string | null {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function loadCsrfCookie() {
  await fetch(`${API_URL}/sanctum/csrf-cookie`, { credentials: "include" });
}

/** Calls /api/v1 with the login cookie. Status 0 means the server could not be reached. */
export async function apiFetch<T>(path: string, { method = "GET", body }: Options = {}): Promise<T> {
  const send = () => {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = csrfToken();
    if (token) headers["X-XSRF-TOKEN"] = token;
    const isForm = body instanceof FormData;
    if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

    return fetch(`${API_URL}/api/v1${path}`, {
      method,
      headers,
      credentials: "include",
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  };

  let response: Response;
  try {
    if (method !== "GET" && !csrfToken()) await loadCsrfCookie();
    response = await send();
    if (response.status === 419) {
      await loadCsrfCookie();
      response = await send();
    }
  } catch {
    throw new ApiError(0, "Network error");
  }

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, json?.message ?? response.statusText, json?.code, json?.errors);
  }
  return json as T;
}
