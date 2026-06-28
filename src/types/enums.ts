// Domain enums shared across the app.
// Mirrors the constants used in the original prototype (ironwill-gym-erp.jsx).

export const PLAN_TYPE = {
  DAILY: "Daily",
  MONTHLY: "Monthly",
  QUARTERLY: "Quarterly",
  HALF_YEARLY: "Half-yearly",
  ANNUAL: "Annual",
} as const;
export type PlanType = (typeof PLAN_TYPE)[keyof typeof PLAN_TYPE];

export const MEMBER_STATUS = {
  ACTIVE: "Active",
  EXPIRED: "Expired",
  SUSPENDED: "Suspended",
  TRIAL: "Trial",
} as const;
export type MemberStatus = (typeof MEMBER_STATUS)[keyof typeof MEMBER_STATUS];

export const PAYMENT_STATUS = {
  PAID: "Paid",
  PENDING: "Pending",
  OVERDUE: "Overdue",
} as const;

export const GENDER = {
  M: "Male",
  F: "Female",
  O: "Other",
} as const;
export type Gender = keyof typeof GENDER;

// Approval/account-access gate for Trainer and Member signups.
// Distinct from MemberStatus/StaffMember.status, which describe
// membership/employment state *after* an account is approved.
export const ACCOUNT_STATUS = {
  PENDING: "Pending", // submitted signup, awaiting Admin review
  TRIAL: "Trial", // optional: Admin-enabled temporary access before full approval
  APPROVED: "Approved", // Admin approved — dashboard access granted
  REJECTED: "Rejected", // Admin rejected — no access
  SUSPENDED: "Suspended", // was approved, access later revoked by Admin
} as const;
export type AccountStatus = (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS];

export const STAFF_ROLE = {
  HEAD_TRAINER: "Head Trainer",
  TRAINER: "Trainer",
  RECEPTIONIST: "Receptionist",
  MANAGER: "Manager",
} as const;
export type StaffRole = (typeof STAFF_ROLE)[keyof typeof STAFF_ROLE];
