import type { ReactNode } from "react";
import { DashboardProvider, useDashboard } from "@context/DashboardContext";
import { useAuthContext } from "@context/AuthContext";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import type { UserRole } from "@apptypes/index";
import { useAutoNotifications } from "@hooks/useAutoNotifications";

/* ── inner shell (needs access to context) ────────────────────────── */
interface ShellProps {
  children: ReactNode;
  role: UserRole;
  userName: string;
}

function DashboardShell({ children, role, userName }: ShellProps) {
  useDashboard();
  useAutoNotifications();

  return (
    <div className="flex h-screen overflow-hidden bg-ink">
      <Sidebar role={role} />

      {/* Main column */}
      <div
        className={`
          flex flex-col flex-1 min-w-0 overflow-hidden
          transition-all duration-300 ease-premium
        `}
      >
        <Topbar role={role} userName={userName} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

/** ── public export ────────────────────────────────────────────────── */
interface DashboardLayoutProps {
  children: ReactNode;
  /**
   * The authenticated user's role. Determines which nav items appear.
   * Defaults to the real signed-in user's role from AuthContext; the
   * override below stays for storybook-style standalone previews.
   */
  role?: UserRole;
  /** Display name shown in topbar + profile dropdown. */
  userName?: string;
}

export default function DashboardLayout({
  children,
  role,
  userName,
}: DashboardLayoutProps) {
  const { user } = useAuthContext();
  const resolvedRole = role ?? user?.role ?? "Admin";
  const resolvedName = userName ?? user?.name ?? "Guest";

  return (
    <DashboardProvider>
      <DashboardShell role={resolvedRole} userName={resolvedName}>
        {children}
      </DashboardShell>
    </DashboardProvider>
  );
}
