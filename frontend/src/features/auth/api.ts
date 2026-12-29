import { API_URL } from "@/lib/api-client";
import { featureApi } from "@/lib/feature-api";

const api = featureApi(true);

/** Pages of the backend that open Keycloak. Use a normal link or form: fetch cannot follow them. */
export const loginUrl = `${API_URL}/api/v1/auth/redirect`;
export const changePasswordUrl = `${API_URL}/api/v1/auth/change-password`;

export type Session = { full_name: string; role: "STUDENT" | "INSTRUCTOR" | "ADMIN" } | null;
export const getSession = () => api.get<Session>("/auth/session", () => null);
export const logout = () => api.send("POST", "/auth/logout");
