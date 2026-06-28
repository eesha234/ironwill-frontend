import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthContext } from "@context/AuthContext";
import { ROUTES } from "@routes/paths";
import type { UserRole } from "@apptypes/index";

interface RequireRoleProps {
  role: UserRole;
  children: ReactNode;
}

/**
 * Wraps RequireAuth's job one level further: confirms the logged-in user's
 * role matches the branch being rendered (Admin/Trainer/Member), and — for
 * Trainer/Member — that their accountStatus is "Approved" before letting
 * them through. Admin never needs the accountStatus check (always Approved
 * on signup). Mismatched roles get redirected to their own dashboard rather
 * than an error page, since this is most likely stale navigation state.
 */
export default function RequireRole({ role, children }: RequireRoleProps) {
  const { user } = useAuthContext();

  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;

  if (user.role !== role) {
    const ownDashboard =
      user.role === "Admin"
        ? ROUTES.ADMIN_DASHBOARD
        : user.role === "Trainer"
        ? ROUTES.TRAINER_DASHBOARD
        : ROUTES.MEMBER_DASHBOARD;
    return <Navigate to={ownDashboard} replace />;
  }

  if (user.role !== "Admin" && user.accountStatus !== "Approved") {
    return <Navigate to={ROUTES.PENDING_APPROVAL} replace />;
  }

  return <>{children}</>;
}
