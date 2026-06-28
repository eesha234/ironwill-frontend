import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthContext } from "@context/AuthContext";
import { ROUTES } from "@routes/paths";

/**
 * Blocks access unless a session is active. Unauthenticated visitors are
 * sent to Login, with the originally requested path preserved so they can
 * be bounced back after a successful login (not yet wired in LoginPage,
 * but the state shape is ready for it).
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuthContext();
  const location = useLocation();

  if (isInitializing) return null;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
