import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDashboard } from "@context/DashboardContext";
import { useAuthContext } from "@context/AuthContext";
import { useNotifications } from "@context/NotificationsContext";
import { useGymSettings } from "@context/GymSettingsContext";
import type { UserRole } from "@apptypes/index";

/* ─────────────────────────────────────────────────────────────────── */
/*  Icons                                                              */
/* ─────────────────────────────────────────────────────────────────── */
const IC = {
  Menu: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  Search: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  Bell: ({ dot }: { dot?: boolean }) => (
    <span className="relative inline-flex">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
      </svg>
      {dot && <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-accent border-2 border-ink-soft animate-pulse" />}
    </span>
  ),
  ChevronDown: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
  Profile: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
    </svg>
  ),
  Settings: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
    </svg>
  ),
  LogOut: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  CheckAll: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12l5 5L17 7"/><path d="M8 12l5 5L22 4"/>
    </svg>
  ),
  Close: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Info: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  Warning: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  Payment: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
    </svg>
  ),
};

/* ─────────────────────────────────────────────────────────────────── */
/*  Data                                                               */
/* ─────────────────────────────────────────────────────────────────── */
type NotifVariant = "info" | "warning" | "success";

/* quick-search mock data */
const SEARCH_DATA = [
  { type: "Member",  label: "Arjun Sharma",   sub: "Monthly · Active",    path: "/admin/members" },
  { type: "Member",  label: "Priya Patel",    sub: "Quarterly · Active",  path: "/admin/members" },
  { type: "Member",  label: "Rohit Verma",    sub: "Monthly · Expired",   path: "/admin/members" },
  { type: "Trainer", label: "Priya Nair",     sub: "Head Trainer",        path: "/admin/trainers" },
  { type: "Trainer", label: "Karan Singh",    sub: "Trainer",             path: "/admin/trainers" },
  { type: "Page",    label: "Payments",       sub: "Manage payments",     path: "/admin/payments" },
  { type: "Page",    label: "Attendance",     sub: "Track attendance",    path: "/admin/attendance" },
  { type: "Page",    label: "Enquiries",      sub: "View enquiries",       path: "/admin/inquiries" },
];

/* ─────────────────────────────────────────────────────────────────── */
/*  Helpers                                                            */
/* ─────────────────────────────────────────────────────────────────── */
function getPageLabel(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const last = parts[parts.length - 1];
  if (!last || last === "admin" || last === "trainer" || last === "member") return "Dashboard";
  return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, " ");
}

const ROLE_STYLE: Record<UserRole, { badge: string; avatar: string; label: string }> = {
  Admin:   { badge: "bg-accent/15 text-accent border-accent/30",         avatar: "from-accent/40 to-accent/10 text-accent",         label: "Administrator" },
  Trainer: { badge: "bg-secondary/15 text-secondary border-secondary/30",avatar: "from-secondary/40 to-secondary/10 text-secondary", label: "Trainer"       },
  Member:  { badge: "bg-purple-400/15 text-purple-300 border-purple-400/30", avatar: "from-purple-400/40 to-purple-400/10 text-purple-300", label: "Member"   },
};

const NOTIF_ICON: Record<NotifVariant, JSX.Element> = {
  info:    <span className="text-accent"><IC.Info /></span>,
  warning: <span className="text-amber-400"><IC.Warning /></span>,
  success: <span className="text-secondary"><IC.Payment /></span>,
};
const NOTIF_DOT: Record<NotifVariant, string> = {
  info:    "bg-accent",
  warning: "bg-amber-400",
  success: "bg-secondary",
};

/* ─────────────────────────────────────────────────────────────────── */
/*  Component                                                          */
/* ─────────────────────────────────────────────────────────────────── */
interface TopbarProps { role: UserRole; userName: string; }

export default function Topbar({ role, userName }: TopbarProps) {
  const { toggleSidebar } = useDashboard();
  const { logout, user } = useAuthContext();
  const { settings: gymSettings } = useGymSettings();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);
  const [searchQ,     setSearchQ]     = useState("");
  const { notifications: notifs, unreadCount: unread, markRead, markAllRead } = useNotifications();

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef   = useRef<HTMLDivElement>(null);
  const searchRef  = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // notifications from context
  const pageLabel   = getPageLabel(location.pathname);
  const rs          = ROLE_STYLE[role];
  const initials    = userName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const searchResults = searchQ.trim().length > 0
    ? SEARCH_DATA.filter(d =>
        d.label.toLowerCase().includes(searchQ.toLowerCase()) ||
        d.sub.toLowerCase().includes(searchQ.toLowerCase())
      )
    : [];

  /* outside click */
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target as Node))   setNotifOpen(false);
      if (searchRef.current  && !searchRef.current.contains(e.target as Node))  { setSearchOpen(false); setSearchQ(""); }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* Cmd/Ctrl+K */
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setNotifOpen(false);
        setProfileOpen(false);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") { setSearchOpen(false); setSearchQ(""); }
    }
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  // markAllRead and markRead come from useNotifications context above

  const settingsRoute = role === "Admin" ? "/admin/settings" : role === "Trainer" ? "/trainer/settings" : "/member/settings";

  return (
    <header className="sticky top-0 z-20 flex items-center h-16 px-3 sm:px-5 gap-2 sm:gap-3 bg-ink-soft/90 backdrop-blur-md border-b border-line shrink-0">

      {/* Hamburger */}
      <button
        onClick={toggleSidebar}
        className="flex items-center justify-center w-9 h-9 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all shrink-0"
        aria-label="Toggle sidebar"
      >
        <IC.Menu />
      </button>

      {/* Page breadcrumb */}
      <div className="hidden sm:flex items-center gap-1.5 text-sm shrink-0">
        <span className="text-white/20">{gymSettings.profile.gymName}</span>
        <span className="text-white/15">/</span>
        <span className="font-body font-semibold text-white/80">{pageLabel}</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* ── Search ─────────────────────────────────────────────────── */}
      <div className="relative" ref={searchRef}>
        {/* collapsed trigger */}
        {!searchOpen && (
          <button
            onClick={() => { setSearchOpen(true); setNotifOpen(false); setProfileOpen(false); setTimeout(() => searchInputRef.current?.focus(), 50); }}
            className="flex items-center gap-2 h-9 px-3 rounded-lg bg-white/5 border border-line text-white/35 hover:text-white/60 hover:border-white/15 transition-all"
          >
            <IC.Search />
            <span className="hidden md:block text-xs font-body">Search…</span>
            <span className="hidden lg:flex items-center gap-0.5 text-[10px] text-white/20 border border-white/10 rounded px-1 py-0.5 font-mono">⌘K</span>
          </button>
        )}

        {/* expanded search input */}
        {searchOpen && (
          <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-ink border border-accent/40 w-64 sm:w-80">
            <IC.Search />
            <input
              ref={searchInputRef}
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search members, trainers, pages…"
              className="flex-1 bg-transparent text-sm text-white placeholder-white/25 focus:outline-none font-body"
            />
            {searchQ && (
              <button onClick={() => setSearchQ("")} className="text-white/30 hover:text-white transition-colors">
                <IC.Close />
              </button>
            )}
          </div>
        )}

        {/* results dropdown */}
        {searchOpen && searchQ.trim().length > 0 && (
          <div className="absolute right-0 top-full mt-2 w-80 rounded-xl glass shadow-glass border border-line overflow-hidden z-50">
            {searchResults.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-white/30 font-body">No results for "{searchQ}"</div>
            ) : (
              <div className="py-1.5 max-h-72 overflow-y-auto">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => { navigate(r.path); setSearchOpen(false); setSearchQ(""); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                  >
                    <span className={`text-[10px] font-bold font-body px-1.5 py-0.5 rounded border shrink-0 ${
                      r.type === "Member"  ? "text-accent bg-accent/10 border-accent/20" :
                      r.type === "Trainer" ? "text-secondary bg-secondary/10 border-secondary/20" :
                                             "text-white/40 bg-white/5 border-white/10"
                    }`}>{r.type}</span>
                    <div className="min-w-0">
                      <p className="text-sm text-white font-body font-medium truncate">{r.label}</p>
                      <p className="text-xs text-white/35 truncate">{r.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Notification Bell ──────────────────────────────────────── */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => { setNotifOpen(p => !p); setProfileOpen(false); setSearchOpen(false); setSearchQ(""); }}
          className={`relative flex items-center justify-center w-9 h-9 rounded-lg transition-all
            ${notifOpen ? "bg-white/10 text-white" : "text-white/40 hover:text-white hover:bg-white/5"}`}
          aria-label="Notifications"
        >
          <IC.Bell dot={unread > 0} />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[16px] h-4 rounded-full bg-accent text-ink text-[10px] font-bold flex items-center justify-center px-1 leading-none">
              {unread}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-84 sm:w-96 rounded-xl glass shadow-glass border border-line overflow-hidden animate-fade-up z-50"
               style={{ width: "min(384px, calc(100vw - 24px))" }}>

            {/* header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-line">
              <div className="flex items-center gap-2">
                <span className="text-sm font-body font-semibold text-white">Notifications</span>
                {unread > 0 && (
                  <span className="text-[10px] font-bold text-accent bg-accent/10 border border-accent/20 px-1.5 py-0.5 rounded-full">
                    {unread} new
                  </span>
                )}
              </div>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition-colors font-body"
                >
                  <IC.CheckAll /> Mark all read
                </button>
              )}
            </div>

            {/* list */}
            <div className="max-h-80 overflow-y-auto divide-y divide-line/50">
              {notifs.map(n => (
                <div
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-white/5 ${!n.read ? "bg-white/[0.02]" : ""}`}
                >
                  {/* variant icon */}
                  <span className={`mt-0.5 shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${
                    n.variant === "warning" ? "bg-amber-400/10" :
                    n.variant === "success" ? "bg-secondary/10" :
                    n.variant === "error" ? "bg-red-400/10" : "bg-accent/10"
                  }`}>
                    {(NOTIF_ICON as any)[n.variant] ?? NOTIF_ICON.info}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs font-body font-semibold leading-tight ${!n.read ? "text-white" : "text-white/60"}`}>
                        {n.message}
                      </p>
                      <span className="text-[10px] text-white/25 shrink-0 mt-0.5">{new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}</span>
                    </div>
                  </div>
                  {!n.read && <span className={`mt-2 shrink-0 w-1.5 h-1.5 rounded-full ${(NOTIF_DOT as any)[n.variant] ?? NOTIF_DOT.info}`} />}
                </div>
              ))}
            </div>

            {/* footer */}
            <div className="px-4 py-2.5 border-t border-line">
              <button
                onClick={() => { navigate(role === "Admin" ? "/admin/notifications" : role === "Trainer" ? "/trainer/notifications" : "/member/notifications"); setNotifOpen(false); }}
                className="text-xs text-accent hover:text-accent-glow transition-colors font-body"
              >
                View all notifications →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Profile Menu ───────────────────────────────────────────── */}
      <div className="relative" ref={profileRef}>
        <button
          onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); setSearchOpen(false); setSearchQ(""); }}
          className={`flex items-center gap-2 h-9 pl-1 pr-2 rounded-lg transition-all group
            ${profileOpen ? "bg-white/10" : "hover:bg-white/5"}`}
          aria-label="User menu"
        >
          {/* Avatar */}
          <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${rs.avatar} flex items-center justify-center text-xs font-bold font-body shrink-0 ring-2 ring-white/10`}>
            {initials}
          </div>
          {/* Name + role */}
          <div className="hidden sm:flex flex-col items-start leading-none gap-0.5">
            <span className="text-xs font-body font-semibold text-white max-w-[96px] truncate">{userName}</span>
            <span className={`text-[9px] font-bold font-body px-1.5 py-px rounded-full border ${rs.badge}`}>{role}</span>
          </div>
          <span className={`text-white/25 transition-all duration-200 hidden sm:block ${profileOpen ? "rotate-180 text-white/50" : ""}`}>
            <IC.ChevronDown />
          </span>
        </button>

        {profileOpen && (
          <div className="absolute right-0 top-full mt-2 w-60 rounded-xl glass shadow-glass border border-line overflow-hidden animate-fade-up z-50">

            {/* Profile header */}
            <div className="px-4 py-4 border-b border-line">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${rs.avatar} flex items-center justify-center text-base font-bold font-body shrink-0 ring-2 ring-white/10`}>
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-body font-semibold text-white leading-tight truncate">{userName}</p>
                  <p className="text-xs text-white/35 font-body truncate mt-0.5">
                    {user?.email ?? (role === "Admin" ? "admin@ironwill.in" : role === "Trainer" ? "trainer@ironwill.in" : "member@ironwill.in")}
                  </p>
                  <span className={`inline-block mt-1.5 text-[9px] font-bold font-body px-2 py-px rounded-full border ${rs.badge}`}>
                    {rs.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="p-1.5 space-y-0.5">
              <button
                onClick={() => setProfileOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-white/65 hover:text-white hover:bg-white/5 transition-all"
              >
                <IC.Profile />
                <span>View Profile</span>
              </button>
              <button
                onClick={() => { setProfileOpen(false); navigate(settingsRoute); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-white/65 hover:text-white hover:bg-white/5 transition-all"
              >
                <IC.Settings />
                <span>Settings</span>
              </button>
            </div>

            {/* Divider */}
            <div className="border-t border-line mx-3" />

            {/* Logout */}
            <div className="p-1.5">
              <button
                onClick={async () => { setProfileOpen(false); await logout(); navigate("/auth/login"); }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-body text-red-400/70 hover:text-red-400 hover:bg-red-400/8 transition-all"
              >
                <IC.LogOut />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
