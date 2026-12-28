export type Plan = {
  id: number;
  code: "FREE" | "PLUS_MONTH" | "PLUS_SEMESTER";
  name: string;
  price_khr: number;
  duration_days: number | null;
  ai_daily_limit: number;
};

export type PaymentStatus = "PENDING" | "CONFIRMED" | "REJECTED";

export type Payment = {
  id: number;
  plan: { id: number; name: string };
  amount_khr: number;
  bank_reference: string;
  status: PaymentStatus;
  created_at: string;
  /** Only for admins. */
  user?: { id: number; full_name: string; email: string };
};

export type Subscription = { plan: Plan; ends_at: string | null };
