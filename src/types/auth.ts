import type { AccountStatus } from "./enums";

// Top-level system role used for routing and dashboard selection.
// Admin = gym owner/staff with full access (instant activation on signup).
// Trainer/Member = require Admin approval before dashboard access (see AccountStatus).
export type UserRole = "Admin" | "Trainer" | "Member";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  /** Free text mobile number, required at signup. */
  phone: string;
  /** Data URL (base64) of the uploaded profile photo, or null if none set. */
  photo: string | null;
  role: UserRole;
  /**
   * Admin accounts are always "Approved" (set at signup, never gated).
   * Trainer/Member accounts start "Pending" and must be moved to
   * "Approved" by an Admin via the Approvals module before they can
   * reach their dashboard. See src/types/approval.ts.
   */
  accountStatus: AccountStatus;
  createdAt: string; // ISO timestamp
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  password: string;
  role: UserRole;
  /**
   * Required only when role === "Admin". Checked against
   * ADMIN_ACCESS_CODE (src/config/adminAccess.ts) in authService.signUp —
   * a temporary frontend-only gate until the backend validates this
   * server-side instead.
   */
  adminCode?: string;
  // Role-specific fields are validated/shaped per role in the service layer,
  // not duplicated into separate signup types per role.
  roleDetails?: Record<string, unknown>;
}
