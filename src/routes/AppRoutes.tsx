import { Route, Routes } from "react-router-dom";
import { ROUTES } from "./paths";

import DashboardLayout from "@components/layout/DashboardLayout";
import { RequireAuth, RequireRole } from "@components/common/guards";

import HomePage from "@pages/Home";
import { LoginPage, RegisterPage, PendingApprovalPage } from "@pages/Auth";
import {
  AdminDashboardPage,
  InquiriesPage,
  ApprovalsPage,
  TrainerDashboardPage,
  MemberDashboardPage,
} from "@pages/Dashboard";
import MembersPage, { TrainerMembersPage } from "@pages/Members";
import TrainersPage from "@pages/Trainers";
import PlansPage, { MemberPlansPage } from "@pages/Plans";
import PaymentsPage, { MemberPaymentsPage } from "@pages/Payments";
import AttendancePage, { MemberAttendancePage, TrainerAttendancePage } from "@pages/Attendance";
import NotificationsPage from "@pages/Notifications";
import SettingsPage from "@pages/Settings";

/**
 * Top-level route table.
 *
 * Public routes (Home, Login, Register) render standalone.
 * /auth/pending-approval is also public-reachable (post-login redirect
 * target) but shows no dashboard content.
 *
 * Everything under /admin, /trainer, /member is gated by TWO checks:
 *   1. RequireAuth   — must be logged in at all
 *   2. RequireRole    — role must match the branch (Admin/Trainer/Member)
 *                        AND, for Trainer/Member, accountStatus must be
 *                        "Approved" — otherwise redirect to
 *                        ROUTES.PENDING_APPROVAL.
 * Admin never needs the accountStatus check (always Approved on signup).
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path={ROUTES.HOME} element={<HomePage />} />
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      <Route path={ROUTES.PENDING_APPROVAL} element={<PendingApprovalPage />} />

      {/* Admin branch — instant access on signup, no approval gate */}
      <Route
        path={ROUTES.ADMIN_DASHBOARD}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><AdminDashboardPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_INQUIRIES}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><InquiriesPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_APPROVALS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><ApprovalsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_MEMBERS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><MembersPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_TRAINERS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><TrainersPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_PLANS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><PlansPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_PAYMENTS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><PaymentsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_ATTENDANCE}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><AttendancePage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_NOTIFICATIONS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><NotificationsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.ADMIN_SETTINGS}
        element={<RequireAuth><RequireRole role="Admin"><DashboardLayout><SettingsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />

      {/* Trainer branch — gated by accountStatus === "Approved" */}
      <Route
        path={ROUTES.TRAINER_DASHBOARD}
        element={<RequireAuth><RequireRole role="Trainer"><DashboardLayout><TrainerDashboardPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.TRAINER_MEMBERS}
        element={<RequireAuth><RequireRole role="Trainer"><DashboardLayout><TrainerMembersPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.TRAINER_ATTENDANCE}
        element={<RequireAuth><RequireRole role="Trainer"><DashboardLayout><TrainerAttendancePage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.TRAINER_NOTIFICATIONS}
        element={<RequireAuth><RequireRole role="Trainer"><DashboardLayout><NotificationsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.TRAINER_SETTINGS}
        element={<RequireAuth><RequireRole role="Trainer"><DashboardLayout><SettingsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />

      {/* Member branch — gated by accountStatus === "Approved" (or "Trial") */}
      <Route
        path={ROUTES.MEMBER_DASHBOARD}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><MemberDashboardPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.MEMBER_PLANS}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><MemberPlansPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.MEMBER_PAYMENTS}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><MemberPaymentsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.MEMBER_ATTENDANCE}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><MemberAttendancePage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.MEMBER_NOTIFICATIONS}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><NotificationsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
      <Route
        path={ROUTES.MEMBER_SETTINGS}
        element={<RequireAuth><RequireRole role="Member"><DashboardLayout><SettingsPage /></DashboardLayout></RequireRole></RequireAuth>}
      />
    </Routes>
  );
}
