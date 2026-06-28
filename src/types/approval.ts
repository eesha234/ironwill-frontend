import type { AccountStatus } from "./enums";
import type { UserRole } from "./auth";

/**
 * Backs the Admin Dashboard's "Approvals" module.
 * One record per signup decision lifecycle for a Trainer or Member account.
 * The *current* state of a record's `status` mirrors the `accountStatus`
 * field on the corresponding Member/StaffMember — this is the audit trail
 * and actionable queue sitting on top of that field, not a duplicate
 * source of truth (updating one updates the other in the service layer).
 */
export interface ApprovalRequest {
  id: string;
  applicantId: string; // Member.id or StaffMember.id
  applicantName: string;
  applicantEmail: string;
  /** Only "Trainer" or "Member" ever appear here — Admins are never gated. */
  role: Extract<UserRole, "Trainer" | "Member">;
  status: AccountStatus;
  requestedAt: string; // ISO datetime — when the signup was submitted
  reviewedAt: string | null; // ISO datetime — when an Admin acted on it
  reviewedBy: string | null; // Admin's AuthUser.id/name
  notes: string | null; // optional reason, mainly used on Reject/Suspend
}

/** Shape of an Admin action taken from the Approvals queue. */
export interface ApprovalDecisionInput {
  requestId: string;
  decision: Extract<AccountStatus, "Approved" | "Rejected" | "Suspended">;
  notes?: string;
}
