"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { PaymentStatus } from "../types";

const KEY = "billing";

export const usePlans = () => useQuery({ queryKey: [KEY, "plans"], queryFn: api.getPlans });
export const useSubscription = () => useQuery({ queryKey: [KEY, "subscription"], queryFn: api.getSubscription });
export const usePayments = () => useQuery({ queryKey: [KEY, "payments"], queryFn: api.getPayments });
export const useSendPayment = () => useSend(KEY, api.sendPayment);

export const useAdminPayments = (status: PaymentStatus, page: number) =>
  useQuery({ queryKey: [KEY, "admin", status, page], queryFn: () => api.getAdminPayments(status, page), placeholderData: keepPreviousData });
export const useReviewPayment = (id: number) => useSend(KEY, (action: "confirm" | "reject") => api.reviewPayment(id, action));
