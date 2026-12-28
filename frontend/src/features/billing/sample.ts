import type { Payment, PaymentStatus, Plan, Subscription } from "./types";

/** The proposed prices from the business model document. */
export const samplePlans = (): Plan[] => [
  { id: 1, code: "FREE", name: "Free", price_khr: 0, duration_days: null, ai_daily_limit: 5 },
  { id: 2, code: "PLUS_MONTH", name: "Plus Month", price_khr: 12000, duration_days: 30, ai_daily_limit: 40 },
  { id: 3, code: "PLUS_SEMESTER", name: "Plus Semester", price_khr: 48000, duration_days: 150, ai_daily_limit: 40 },
];

export const sampleSubscription = (): Subscription => ({ plan: samplePlans()[0], ends_at: null });

const PAYMENTS: Payment[] = [
  { id: 1, plan: { id: 2, name: "Plus Month" }, amount_khr: 12000, bank_reference: "SAMPLE-001", status: "PENDING", created_at: "2026-12-30T03:00:00Z" },
  { id: 2, plan: { id: 3, name: "Plus Semester" }, amount_khr: 48000, bank_reference: "SAMPLE-002", status: "REJECTED", created_at: "2026-12-29T03:00:00Z" },
];

export const samplePayments = () => PAYMENTS;
export const sampleAdminPayments = (status: PaymentStatus) =>
  PAYMENTS.filter((payment) => payment.status === status).map((payment) => ({
    ...payment,
    user: { id: 1, full_name: "Sample Student", email: "student@example.com" },
  }));
