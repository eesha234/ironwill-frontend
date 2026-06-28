import { useState, useMemo } from "react";
import {
  LogIn, LogOut, Search, Users, CheckCircle2,
  Calendar, Fingerprint, X, ChevronLeft, ChevronRight,
} from "lucide-react";
import { useAttendance } from "@context/AttendanceContext";
import { useMembers } from "@context/MembersContext";

/* ─── helpers ─── */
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
  Late:    "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Absent:  "bg-white/5 text-white/40 border-line",
};

export default function AttendancePage() {
  const { records, checkIn, checkOut, todayRecords, isCheckedIn, getActiveRecord, todayCount, currentlyIn } = useAttendance();
  const { members } = useMembers();

  const [query, setQuery] = useState("");
  const [viewDate, setViewDate] = useState(new Date().toISOString().split("T")[0]);
  const [tab, setTab] = useState<"today" | "history">("today");
  const [memberQuery, setMemberQuery] = useState("");
  const [checkInOpen, setCheckInOpen] = useState(false);

  // Active members only for check-in
  const activeMembers = members.filter((m) => m.status === "Active" || m.status === "Trial");

  // Filter for member search in check-in panel
  const searchedMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return activeMembers.slice(0, 8);
    return activeMembers.filter((m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)).slice(0, 8);
  }, [activeMembers, memberQuery]);

  // History view
  const dateRecords = useMemo(() => {
    return records.filter((r) => r.date === viewDate);
  }, [records, viewDate]);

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

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-white">Attendance</h1>
          <p className="text-sm text-white/40 mt-0.5">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-white/5 border border-line rounded-lg text-xs text-white/50">
            <Fingerprint size={13} className="text-white/30" />
            Biometric — Ready for Integration
          </div>
          <button
            onClick={() => setCheckInOpen(!checkInOpen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-accent text-ink font-semibold text-sm rounded-lg hover:bg-accent/90 transition-colors"
          >
            <LogIn size={16} /> Mark Attendance
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Visits", value: todayCount, color: "text-accent", bg: "bg-accent/10", border: "border-accent/20", icon: Users },
          { label: "Currently In", value: currentlyIn, color: "text-secondary", bg: "bg-secondary/10", border: "border-secondary/20", icon: LogIn },
          { label: "Checked Out", value: todayCount - currentlyIn, color: "text-white", bg: "bg-white/5", border: "border-line", icon: LogOut },
          { label: "Active Members", value: activeMembers.length, color: "text-purple-400", bg: "bg-purple-400/10", border: "border-purple-400/20", icon: CheckCircle2 },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-xl border border-line p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/40 uppercase tracking-wider">{s.label}</span>
              <span className={`w-7 h-7 rounded-lg ${s.bg} ${s.color} border ${s.border} flex items-center justify-center`}>
                <s.icon size={14} />
              </span>
            </div>
            <p className={`font-display text-3xl tracking-wide ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Check-in Panel */}
      {checkInOpen && (
        <div className="bg-card border border-accent/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2"><LogIn size={15} className="text-accent" /> Quick Check-In / Check-Out</h3>
            <button onClick={() => setCheckInOpen(false)} className="text-white/30 hover:text-white"><X size={15} /></button>
          </div>
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              value={memberQuery} onChange={(e) => setMemberQuery(e.target.value)}
              placeholder="Search member by name or phone…"
              className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-line rounded-lg text-sm text-white placeholder-white/30 focus:outline-none focus:border-accent/50"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {searchedMembers.map((m) => {
              const checkedIn = isCheckedIn(m.id);
              const activeRec = getActiveRecord(m.id);
              return (
                <div key={m.id} className="flex items-center justify-between bg-white/[0.03] border border-line rounded-lg p-3 gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{m.name}</p>
                    <p className="text-xs text-white/40">{m.planType}</p>
                    {checkedIn && activeRec && (
                      <p className="text-xs text-secondary mt-0.5">In since {fmtTime(activeRec.checkIn)}</p>
                    )}
                  </div>
                  {checkedIn && activeRec ? (
                    <button
                      onClick={() => checkOut(activeRec.id)}
                      className="shrink-0 px-2.5 py-1.5 bg-amber-400/10 border border-amber-400/30 text-amber-400 rounded-lg text-xs font-medium hover:bg-amber-400/20 transition-colors flex items-center gap-1"
                    >
                      <LogOut size={11} /> Out
                    </button>
                  ) : (
                    <button
                      onClick={() => checkIn(m.id, m.name)}
                      className="shrink-0 px-2.5 py-1.5 bg-secondary/10 border border-secondary/30 text-secondary rounded-lg text-xs font-medium hover:bg-secondary/20 transition-colors flex items-center gap-1"
                    >
                      <LogIn size={11} /> In
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {searchedMembers.length === 0 && <p className="text-center text-white/30 py-4 text-sm">No members found</p>}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-line">
        <button
          onClick={() => setTab("today")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${tab === "today" ? "text-accent border-accent" : "text-white/40 border-transparent hover:text-white"}`}
        >
          Today ({todayCount})
        </button>
        <button
          onClick={() => setTab("history")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${tab === "history" ? "text-accent border-accent" : "text-white/40 border-transparent hover:text-white"}`}
        >
          History
        </button>
      </div>

      {/* Date nav (history only) */}
      {tab === "history" && (
        <div className="flex items-center gap-3">
          <button onClick={() => navigateDate(-1)} className="p-2 rounded-lg bg-card border border-line hover:border-white/15 text-white/60 hover:text-white transition-colors"><ChevronLeft size={15} /></button>
          <input type="date" value={viewDate} onChange={(e) => setViewDate(e.target.value)} className="px-3 py-2 bg-card border border-line rounded-lg text-sm text-white focus:outline-none focus:border-accent/50" max={today} />
          <button onClick={() => navigateDate(1)} className="p-2 rounded-lg bg-card border border-line hover:border-white/15 text-white/60 hover:text-white transition-colors" disabled={viewDate >= today}><ChevronRight size={15} /></button>
          <span className="text-sm text-white/40">{fmtDate(viewDate)}</span>
        </div>
      )}

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search member…" className="w-full pl-9 pr-3 py-2.5 bg-card border border-line rounded-lg text-sm text-white placeholder-white/30 focus:outline-none focus:border-accent/50" />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={13} /></button>}
        </div>
        <span className="text-sm text-white/40">{filtered.length} records</span>
      </div>

      {/* Records Table */}
      <div className="bg-card rounded-xl border border-line overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Member", "Date", "Check In", "Check Out", "Duration", "Status"].map((h) => (
                <th key={h} className="text-left py-3 px-4 text-xs font-medium text-white/40 uppercase tracking-wider">{h}</th>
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
                <tr key={r.id} className="border-b border-line/50 hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 font-medium text-white">{r.memberName}</td>
                  <td className="py-3 px-4 text-white/50">{fmtDate(r.date)}</td>
                  <td className="py-3 px-4 text-secondary">{fmtTime(r.checkIn)}</td>
                  <td className="py-3 px-4 text-white/60">
                    {r.checkOut ? fmtTime(r.checkOut) : (
                      <span className="text-amber-400 text-xs animate-pulse">● Still in</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-white/50">{fmtDuration(r.duration)}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border ${STATUS_STYLE[r.status]}`}>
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
