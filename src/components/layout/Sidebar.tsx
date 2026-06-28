import { NavLink, useLocation } from "react-router-dom";
import { useDashboard } from "@context/DashboardContext";
import type { UserRole } from "@apptypes/index";
import { ROUTES } from "@routes/paths";
import logoImg from "@assets/logo/ironwill-logo.jpg";

/* ── icons (inline SVGs to avoid dep) ────────────────────────────── */
const Icons = {
  Dashboard: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  Inquiries: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
    </svg>
  ),
  Approvals: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M22 11l-3 3-1.5-1.5"/>
    </svg>
  ),
  Members: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
    </svg>
  ),
  Trainers: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0112 0v2"/>
      <path d="M14 14l2 2 4-4"/>
    </svg>
  ),
  Plans: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
      <path d="M8 14h.01M12 14h.01M16 14h.01"/>
    </svg>
  ),
  Payments: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>
    </svg>
  ),
  Attendance: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Notifications: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93l-1.42 1.42M4.93 19.07l1.42-1.42M19.07 19.07l-1.42-1.42M4.93 4.93l1.42 1.42M21 12h-2M5 12H3M12 21v-2M12 5V3"/>
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  ),
  Dumbbell: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5h11M6.5 17.5h11M6 8V6M6 18v-2M18 8V6M18 18v-2M4 9v6M20 9v6"/>
    </svg>
  ),
};

/* ── nav config per role ──────────────────────────────────────────── */
type NavItem = { label: string; path: string; icon: () => JSX.Element };

const NAV_CONFIG: Record<UserRole, NavItem[]> = {
  Admin: [
    { label: "Dashboard",     path: ROUTES.ADMIN_DASHBOARD,      icon: Icons.Dashboard },
    { label: "Enquiries",     path: ROUTES.ADMIN_INQUIRIES,      icon: Icons.Inquiries },
    { label: "Approvals",     path: ROUTES.ADMIN_APPROVALS,      icon: Icons.Approvals },
    { label: "Members",       path: ROUTES.ADMIN_MEMBERS,        icon: Icons.Members },
    { label: "Trainers",      path: ROUTES.ADMIN_TRAINERS,       icon: Icons.Trainers },
    { label: "Plans",         path: ROUTES.ADMIN_PLANS,          icon: Icons.Plans },
    { label: "Payments",      path: ROUTES.ADMIN_PAYMENTS,       icon: Icons.Payments },
    { label: "Attendance",    path: ROUTES.ADMIN_ATTENDANCE,     icon: Icons.Attendance },
    { label: "Notifications", path: ROUTES.ADMIN_NOTIFICATIONS,  icon: Icons.Notifications },
    { label: "Settings",      path: ROUTES.ADMIN_SETTINGS,       icon: Icons.Settings },
  ],
  Trainer: [
    { label: "Dashboard",     path: ROUTES.TRAINER_DASHBOARD,    icon: Icons.Dashboard },
    { label: "Members",       path: ROUTES.TRAINER_MEMBERS,      icon: Icons.Members },
    { label: "Attendance",    path: ROUTES.TRAINER_ATTENDANCE,   icon: Icons.Attendance },
    { label: "Notifications", path: ROUTES.TRAINER_NOTIFICATIONS,icon: Icons.Notifications },
    { label: "Settings",      path: ROUTES.TRAINER_SETTINGS,     icon: Icons.Settings },
  ],
  Member: [
    { label: "Dashboard",     path: ROUTES.MEMBER_DASHBOARD,     icon: Icons.Dashboard },
    { label: "My Plans",      path: ROUTES.MEMBER_PLANS,         icon: Icons.Plans },
    { label: "Payments",      path: ROUTES.MEMBER_PAYMENTS,      icon: Icons.Payments },
    { label: "Attendance",    path: ROUTES.MEMBER_ATTENDANCE,    icon: Icons.Attendance },
    { label: "Notifications", path: ROUTES.MEMBER_NOTIFICATIONS, icon: Icons.Notifications },
    { label: "Settings",      path: ROUTES.MEMBER_SETTINGS,      icon: Icons.Settings },
  ],
};

interface SidebarProps {
  role: UserRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const { sidebarOpen, toggleSidebar, closeSidebar } = useDashboard();
  const location = useLocation();
  const navItems = NAV_CONFIG[role];

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-30 h-full flex flex-col
          bg-ink-raised border-r border-line
          transition-all duration-300 ease-premium
          ${sidebarOpen ? "w-60" : "w-[68px]"}
          lg:relative lg:z-auto lg:translate-x-0
          ${!sidebarOpen ? "-translate-x-full lg:translate-x-0" : "translate-x-0"}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center h-16 border-b border-line shrink-0 px-4 overflow-hidden ${sidebarOpen ? "gap-3" : "justify-center"}`}>
          <img
            src={logoImg}
            alt="IronWill"
            className="h-8 w-8 shrink-0 rounded-lg object-cover"
          />
          <div className={`flex flex-col overflow-hidden transition-all duration-300 ${sidebarOpen ? "opacity-100 w-auto" : "opacity-0 w-0"}`}>
            <span className="font-display text-base tracking-wide text-white whitespace-nowrap">
              IRON<span className="text-accent">WILL</span>
            </span>
            <span className="font-body text-[9px] tracking-widest text-white/40 uppercase whitespace-nowrap">
              Fitness Club
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 space-y-0.5 px-2">
          {navItems.map(({ label, path, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <NavLink
                key={path}
                to={path}
                onClick={() => { if (window.innerWidth < 1024) closeSidebar(); }}
                title={!sidebarOpen ? label : undefined}
                className={`
                  group relative flex items-center gap-3 rounded-lg px-3 py-2.5
                  text-sm font-body font-medium transition-all duration-150
                  ${isActive
                    ? "bg-accent/10 text-accent"
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                  }
                `}
              >
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-accent" />
                )}
                <span className="shrink-0"><Icon /></span>
                <span className={`whitespace-nowrap transition-all duration-300 ${sidebarOpen ? "opacity-100" : "opacity-0 w-0 overflow-hidden"}`}>
                  {label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse toggle (desktop) */}
        <div className="shrink-0 border-t border-line p-2 hidden lg:flex justify-end">
          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-white/40 hover:bg-white/5 hover:text-white transition-all duration-150"
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <span className={`transition-transform duration-300 ${sidebarOpen ? "" : "rotate-180"}`}>
              <Icons.ChevronLeft />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
