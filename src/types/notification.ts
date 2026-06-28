export type NotificationVariant = "success" | "error" | "info" | "warning";
export type NotificationCategory =
  | "membership_expiring"
  | "membership_expired"
  | "payment_pending"
  | "payment_success"
  | "new_member"
  | "approval_approved"
  | "approval_rejected"
  | "general";

export interface AppNotification {
  id: string;
  userId?: string | null;
  roleAudience?: string | null;
  message: string;
  variant: NotificationVariant;
  category: NotificationCategory;
  memberId?: string;
  memberName?: string;
  createdAt: string; // ISO datetime
  read: boolean;
}
