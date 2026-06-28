import type { Payment, NewPaymentInput } from "@apptypes/payment";
import { apiGet, apiPost, apiPut, apiDelete } from "./apiClient";

export interface PaymentStats {
  totalRevenue: number;
  monthlyRevenue: number;
  todayRevenue: number;
  pendingCount: number;
  overdueCount: number;
}

export async function fetchPayments(params?: {
  memberId?: string;
  status?: string;
}): Promise<Payment[]> {
  const qs = params
    ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString()
    : "";
  return apiGet<Payment[]>(`/payments${qs}`);
}

export async function fetchPayment(id: string): Promise<Payment> {
  return apiGet<Payment>(`/payments/${id}`);
}

export async function createPayment(data: NewPaymentInput): Promise<Payment> {
  return apiPost<Payment>("/payments", data);
}

export async function updatePayment(id: string, data: NewPaymentInput): Promise<Payment> {
  return apiPut<Payment>(`/payments/${id}`, data);
}

export async function deletePayment(id: string): Promise<void> {
  return apiDelete(`/payments/${id}`);
}

export async function fetchPaymentStats(): Promise<PaymentStats> {
  return apiGet<PaymentStats>("/payments/stats");
}
