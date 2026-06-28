export const ROUTES = {
  HOME: "/",
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  PENDING_APPROVAL: "/auth/pending-approval",

  // Admin
  ADMIN_DASHBOARD: "/admin",
  ADMIN_INQUIRIES: "/admin/inquiries",
  ADMIN_APPROVALS: "/admin/approvals",
  ADMIN_MEMBERS: "/admin/members",
  ADMIN_TRAINERS: "/admin/trainers",
  ADMIN_PLANS: "/admin/plans",
  ADMIN_PAYMENTS: "/admin/payments",
  ADMIN_ATTENDANCE: "/admin/attendance",
  ADMIN_ANALYTICS: "/admin/analytics",
  ADMIN_NOTIFICATIONS: "/admin/notifications",
  ADMIN_SETTINGS: "/admin/settings",

  // Trainer
  TRAINER_DASHBOARD: "/trainer",
  TRAINER_MEMBERS: "/trainer/members",
  TRAINER_ATTENDANCE: "/trainer/attendance",
  TRAINER_ANALYTICS: "/trainer/analytics",
  TRAINER_NOTIFICATIONS: "/trainer/notifications",
  TRAINER_SETTINGS: "/trainer/settings",

  // Member
  MEMBER_DASHBOARD: "/member",
  MEMBER_PLANS: "/member/plans",
  MEMBER_PAYMENTS: "/member/payments",
  MEMBER_ATTENDANCE: "/member/attendance",
  MEMBER_ANALYTICS: "/member/analytics",
  MEMBER_NOTIFICATIONS: "/member/notifications",
  MEMBER_SETTINGS: "/member/settings",
} as const;

export type RouteKey = keyof typeof ROUTES;

/**
 * Maps a role to its dashboard landing route. Used immediately after
 * login (role detection step) and as the redirect target from guards.
 */
export const DASHBOARD_ROUTE_BY_ROLE = {
  Admin: ROUTES.ADMIN_DASHBOARD,
  Trainer: ROUTES.TRAINER_DASHBOARD,
  Member: ROUTES.MEMBER_DASHBOARD,
} as const;
