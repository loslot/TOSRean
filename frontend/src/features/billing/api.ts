import { apiFetch, type Paginated } from "@/lib/api-client";
import { queryString } from "@/lib/feature-api";
import type { Payment, PaymentStatus, Plan, Subscription } from "./types";

const get = <T>(path: string) => apiFetch<{ data: T }>(path).then((response) => response.data);

export const getPlans = () => get<Plan[]>("/plans");
export const getSubscription = () => get<Subscription>("/my/subscription");
export const getPayments = () => get<Payment[]>("/my/payments");
/** The server sets the price. */
export const sendPayment = (body: { plan_id: number; bank_reference: string }) =>
  apiFetch<{ data: Payment }>("/payments", { method: "POST", body }).then((response) => response.data);

export const getAdminPayments = (status: PaymentStatus, page: number) =>
  apiFetch<Paginated<Payment>>(`/admin/payments${queryString({ status, page })}`);
export const reviewPayment = (id: number, action: "confirm" | "reject") => apiFetch(`/admin/payments/${id}/${action}`, { method: "POST" });
