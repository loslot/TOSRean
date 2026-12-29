"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { Payment, PaymentStatus } from "../types";

const KEY = "billing";

export const usePlans = () => useQuery({ queryKey: [KEY, "plans"], queryFn: api.getPlans });
export const useSubscription = () => useQuery({ queryKey: [KEY, "subscription"], queryFn: api.getSubscription });
export const usePayments = () => useQuery({ queryKey: [KEY, "payments"], queryFn: api.getPayments });
export const useSendPayment = () => useSend(KEY, api.sendPayment);

export const useAdminPayments = (status: PaymentStatus, page: number) =>
  useQuery({ queryKey: [KEY, "admin", status, page], queryFn: () => api.getAdminPayments(status, page), placeholderData: keepPreviousData });
export const useReviewPayment = (id: number) => useSend(KEY, (action: "confirm" | "reject") => api.reviewPayment(id, action));

/** The payment that was sent, asked again every 5 seconds until an admin has checked it. */
export function usePaymentUpdates(sent: Payment): Payment {
  const find = (payments?: Payment[]) => payments?.find((payment) => payment.id === sent.id) ?? sent;
  const { data } = useQuery({
    queryKey: [KEY, "payments"],
    queryFn: api.getPayments,
    refetchInterval: (query) => (find(query.state.data).status === "PENDING" ? 5000 : false),
  });
  return find(data);
}
