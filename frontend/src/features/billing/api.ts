import { featureApi, queryString } from "@/lib/feature-api";
import { sampleAdminPayments, samplePayments, samplePlans, sampleSubscription } from "./sample";
import type { Payment, PaymentStatus, Plan, Subscription } from "./types";

/** Change to true when backend/app/Features/Billing is finished. */
const api = featureApi(false);
export const isSample = api.isSample;

export const getPlans = () => api.get<Plan[]>("/plans", samplePlans);
export const getSubscription = () => api.get<Subscription>("/my/subscription", sampleSubscription);
export const getPayments = () => api.get<Payment[]>("/my/payments", samplePayments);
/** The server sets the price. */
export const sendPayment = (input: { plan_id: number; bank_reference: string }) => api.send("POST", "/payments", input);

export const getAdminPayments = (status: PaymentStatus, page: number) =>
  api.getPage<Payment>(`/admin/payments${queryString({ status, page })}`, () => sampleAdminPayments(status));
export const reviewPayment = (id: number, action: "confirm" | "reject") => api.send("POST", `/admin/payments/${id}/${action}`);
