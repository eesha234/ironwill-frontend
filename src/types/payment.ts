export type PaymentMode = "Cash" | "UPI" | "Card" | "Bank Transfer" | "Other";
export type PaymentStatus = "Paid" | "Pending" | "Overdue";

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  membershipPlan: string;
  amount: number;
  paymentDate: string; // ISO date
  paymentMode: PaymentMode | null;
  transactionRef: string;
  status: PaymentStatus;
  notes: string;
  createdAt: string; // ISO datetime
}

export type NewPaymentInput = Omit<Payment, "id" | "createdAt">;
