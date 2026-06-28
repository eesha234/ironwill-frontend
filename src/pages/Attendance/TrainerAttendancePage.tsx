/**
 * TrainerAttendancePage
 * Trainer-facing attendance — check-in/out and history scoped to
 * members.trainerId === the logged-in trainer's id (same linkage
 * TrainerDashboardPage / TrainerMembersPage use). A trainer can mark
 * attendance for their own roster, but the member-search and history
 * here never surface members assigned to other trainers.
 *
 * This is the page that should be mounted at /trainer/attendance. It
 * must NOT be the Admin AttendancePage (which can check in/out and view
 * history for every member in the gym, regardless of trainer) — that
 * was a route-scoping bug, not an intentional feature for Trainers.
 */
import { useState, useMemo } from "react";
import {
  LogIn, LogOut, Search, Users, CheckCircle2,
  Calendar, X, ChevronLeft, ChevronRight,
} from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useAttendance } from "@context/AttendanceContext";
import { useMembers } from "@context/MembersContext";

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const fmtDuration = (min: number | null) => {
  if (!min) return "—";
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
};

const STATUS_STYLE: Record<string, string> = {
  Present: "bg-secondary/10 text-secondary border-secondary/30",
  Late: "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Absent: "bg-white/5 text-white/40 border-line",
};

export default function TrainerAttendancePage() {
  const { user } = useAuthContext();
  const { records, checkIn, checkOut, isCheckedIn, getActiveRecord } = useAttendance();
  const { members } = useMembers();

  const [query, setQuery] = useState("");
  const [viewDate, setViewDate] = useState(new Date().toISOString().split("T")[0]);
  const [tab, setTab] = useState<"today" | "history">("today");
  const [memberQuery, setMemberQuery] = useState("");
  const [checkInOpen, setCheckInOpen] = useState(false);

  const myMembers = useMemo(() => members.filter((m) => m.trainerId === user?.id), [members, user?.id]);
  const myMemberIds = useMemo(() => new Set(myMembers.map((m) => m.id)), [myMembers]);
  const activeMembers = myMembers.filter((m) => m.status === "Active" || m.status === "Trial");

  const myRecords = useMemo(() => records.filter((r) => myMemberIds.has(r.memberId)), [records, myMemberIds]);

  const today = new Date().toISOString().split("T")[0];
  const todayRecords = useMemo(() => myRecords.filter((r) => r.date === today), [myRecords, today]);

  const searchedMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return activeMembers.slice(0, 8);
    return activeMembers.filter((m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)).slice(0, 8);
  }, [activeMembers, memberQuery]);

  const dateRecords = useMemo(() => myRecords.filter((r) => r.date === viewDate), [myRecords, viewDate]);
  const displayRecords = tab === "today" ? todayRecords : dateRecords;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return displayRecords;
    return displayRecords.filter((r) => r.memberName.toLowerCase().includes(q));
  }, [displayRecords, query]);

  const navigateDate = (dir: -1 | 1) => {
    const d = new Date(viewDate);
    d.setDate(d.getDate() + dir);
    setViewDate(d.toISOString().split("T")[0]);
  };

  const currentlyIn = todayRecords.filter((r) => r.checkOut === null).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide text-white">My Members' Attendance</h1>
          <p className="mt-1 text-sm text-white/45">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => setCheckInOpen(!checkInOpen)}
          className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent/90"
        >
          <LogIn size={16} /> Mark Attendance
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Today's Visits", value: todayRecords.length, color: "text-accent", bg: "bg-accent/10", border: "border-accent/20", icon: Users },
          { label: "Currently In", value: currentlyIn, color: "text-secondary", bg: "bg-secondary/10", border: "border-secondary/20", icon: LogIn },
          { label: "Checked Out", value: todayRecords.length - currentlyIn, color: "text-white", bg: "bg-white/5", border: "border-line", icon: LogOut },
          { label: "My Members", value: myMembers.length, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/20", icon: CheckCircle2 },
        ].map((s) => (
          <div key={s.label} className="flex flex-col gap-2 rounded-xl border border-line bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-white/40">{s.label}</span>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${s.bg} ${s.color} border ${s.border}`}>
                <s.icon size={14} />
              </span>
            </div>
            <p className={`font-display text-3xl tracking-wide ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Check-in Panel */}
      {checkInOpen && (
        <div className="rounded-xl border border-accent/20 bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white"><LogIn size={15} className="text-accent" /> Quick Check-In / Check-Out</h3>
            <button onClick={() => setCheckInOpen(false)} className="text-white/30 hover:text-white"><X size={15} /></button>
          </div>
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={memberQuery} onChange={(e) => setMemberQuery(e.target.value)}
              placeholder="Search your members by name or phone…"
              className="w-full rounded-lg border border-line bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50"
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {searchedMembers.map((m) => {
              const checkedIn = isCheckedIn(m.id);
              const activeRec = getActiveRecord(m.id);
              return (
                <div key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-white/[0.03] p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{m.name}</p>
                    <p className="text-xs text-white/40">{m.planType}</p>
                    {checkedIn && activeRec && <p className="mt-0.5 text-xs text-secondary">In since {fmtTime(activeRec.checkIn)}</p>}
                  </div>
                  {checkedIn && activeRec ? (
                    <button onClick={() => checkOut(activeRec.id)}
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-xs font-medium text-amber-400 transition-colors hover:bg-amber-400/20">
                      <LogOut size={11} /> Out
                    </button>
                  ) : (
                    <button onClick={() => checkIn(m.id, m.name)}
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-secondary/30 bg-secondary/10 px-2.5 py-1.5 text-xs font-medium text-secondary transition-colors hover:bg-secondary/20">
                      <LogIn size={11} /> In
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {searchedMembers.length === 0 && <p className="py-4 text-center text-sm text-white/30">No members found in your roster</p>}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-line">
        <button onClick={() => setTab("today")}
          className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${tab === "today" ? "border-accent text-accent" : "border-transparent text-white/40 hover:text-white"}`}>
          Today ({todayRecords.length})
        </button>
        <button onClick={() => setTab("history")}
          className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${tab === "history" ? "border-accent text-accent" : "border-transparent text-white/40 hover:text-white"}`}>
          History
        </button>
      </div>

      {tab === "history" && (
        <div className="flex items-center gap-3">
          <button onClick={() => navigateDate(-1)} className="rounded-lg border border-line bg-card p-2 text-white/60 transition-colors hover:border-white/15 hover:text-white"><ChevronLeft size={15} /></button>
          <input type="date" value={viewDate} onChange={(e) => setViewDate(e.target.value)} max={today}
            className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
          <button onClick={() => navigateDate(1)} disabled={viewDate >= today}
            className="rounded-lg border border-line bg-card p-2 text-white/60 transition-colors hover:border-white/15 hover:text-white disabled:opacity-30"><ChevronRight size={15} /></button>
          <span className="text-sm text-white/40">{fmtDate(viewDate)}</span>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search member…"
            className="w-full rounded-lg border border-line bg-card py-2.5 pl-9 pr-3 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50" />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={13} /></button>}
        </div>
        <span className="text-sm text-white/40">{filtered.length} records</span>
      </div>

      {/* Records Table */}
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Member", "Date", "Check In", "Check Out", "Duration", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/40">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-16 text-center text-white/30">
                  <Calendar size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No attendance records for this date</p>
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="border-b border-line/50 last:border-b-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 font-medium text-white">{r.memberName}</td>
                  <td className="px-4 py-3 text-white/50">{fmtDate(r.date)}</td>
                  <td className="px-4 py-3 text-secondary">{fmtTime(r.checkIn)}</td>
                  <td className="px-4 py-3 text-white/60">
                    {r.checkOut ? fmtTime(r.checkOut) : <span className="animate-pulse text-xs text-amber-400">● Still in</span>}
                  </td>
                  <td className="px-4 py-3 text-white/50">{fmtDuration(r.duration)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs ${STATUS_STYLE[r.status]}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
