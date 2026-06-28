import { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { ReactNode } from "react";
import type { Payment, NewPaymentInput } from "@apptypes/payment";
import * as paymentsApi from "@services/paymentsService";
import { useMembers } from "./MembersContext";

interface PaymentsContextValue {
  payments: Payment[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addPayment: (input: NewPaymentInput) => Promise<Payment>;
  updatePayment: (id: string, input: NewPaymentInput) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  // Derived stats (from payments list; server also provides /payments/stats)
  totalRevenue: number;
  monthlyRevenue: number;
  todayRevenue: number;
  pendingCount: number;
  overdueCount: number;
}

const PaymentsContext = createContext<PaymentsContextValue | null>(null);

export function PaymentsProvider({ children }: { children: ReactNode }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { reload: reloadMembers } = useMembers();

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await paymentsApi.fetchPayments();
      setPayments(data);
    } catch (err: any) {
      setError(err.message ?? "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addPayment = useCallback(async (input: NewPaymentInput): Promise<Payment> => {
    const payment = await paymentsApi.createPayment(input);
    setPayments((prev) => [payment, ...prev]);
    // Backend syncs member amountPaid; refresh member list
    if (input.status === "Paid") reloadMembers();
    return payment;
  }, [reloadMembers]);

  const updatePayment = useCallback(async (id: string, input: NewPaymentInput) => {
    const updated = await paymentsApi.updatePayment(id, input);
    setPayments((prev) => prev.map((p) => (p.id === id ? updated : p)));
    reloadMembers(); // status change may affect member's amountPaid
  }, [reloadMembers]);

  const deletePayment = useCallback(async (id: string) => {
    await paymentsApi.deletePayment(id);
    setPayments((prev) => prev.filter((p) => p.id !== id));
    reloadMembers();
  }, [reloadMembers]);

  // ── Derived stats ─────────────────────────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];
  const thisMonth = today.slice(0, 7);
  const paidPayments = payments.filter((p) => p.status === "Paid");
  const totalRevenue = paidPayments.reduce((s, p) => s + p.amount, 0);
  const monthlyRevenue = paidPayments
    .filter((p) => p.paymentDate.startsWith(thisMonth))
    .reduce((s, p) => s + p.amount, 0);
  const todayRevenue = paidPayments
    .filter((p) => p.paymentDate === today)
    .reduce((s, p) => s + p.amount, 0);
  const pendingCount = payments.filter((p) => p.status === "Pending").length;
  const overdueCount = payments.filter((p) => p.status === "Overdue").length;

  return (
    <PaymentsContext.Provider
      value={{
        payments, loading, error, reload,
        addPayment, updatePayment, deletePayment,
        totalRevenue, monthlyRevenue, todayRevenue, pendingCount, overdueCount,
      }}
    >
      {children}
    </PaymentsContext.Provider>
  );
}

export function usePayments(): PaymentsContextValue {
  const ctx = useContext(PaymentsContext);
  if (!ctx) throw new Error("usePayments must be used within PaymentsProvider");
  return ctx;
}
