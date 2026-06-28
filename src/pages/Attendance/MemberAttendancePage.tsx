/**
 * MemberAttendancePage
 * Member-facing attendance history — read-only, scoped to the logged-in
 * member's own records. No check-in/check-out controls here: marking
 * attendance is a front-desk/staff action (see Admin/Trainer Attendance
 * pages), not something a Member should be able to do for themselves or
 * anyone else.
 *
 * This is the page that should be mounted at /member/attendance. It must
 * NOT be the Admin AttendancePage (which lists and can check in/out every
 * member in the gym) — that was a route-scoping bug, not an intentional
 * feature for Members.
 */
import { useMemo, useState } from "react";
import { Calendar, Clock, LogIn, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";
import { useAttendance } from "@context/AttendanceContext";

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

export default function MemberAttendancePage() {
  const { user } = useAuthContext();
  const { members } = useMembers();
  const { records, isCheckedIn, getActiveRecord } = useAttendance();

  const [tab, setTab] = useState<"recent" | "history">("recent");
  const [viewDate, setViewDate] = useState(new Date().toISOString().split("T")[0]);

  const member = useMemo(() => members.find((m) => m.id === user?.id) ?? null, [members, user?.id]);

  const myRecords = useMemo(
    () => (member ? records.filter((r) => r.memberId === member.id) : []).sort((a, b) => b.checkIn.localeCompare(a.checkIn)),
    [records, member]
  );

  const dateRecords = useMemo(() => myRecords.filter((r) => r.date === viewDate), [myRecords, viewDate]);
  const displayRecords = tab === "recent" ? myRecords.slice(0, 15) : dateRecords;

  const today = new Date().toISOString().split("T")[0];
  const navigateDate = (dir: -1 | 1) => {
    const d = new Date(viewDate);
    d.setDate(d.getDate() + dir);
    setViewDate(d.toISOString().split("T")[0]);
  };

  const thisMonthCount = myRecords.filter((r) => r.date.startsWith(today.slice(0, 7))).length;
  const checkedIn = member ? isCheckedIn(member.id) : false;
  const activeRecord = member ? getActiveRecord(member.id) : undefined;

  if (!member) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center text-white/40">
        <Calendar size={28} strokeWidth={1.5} />
        <p className="text-sm">We couldn't find your member profile yet. Try refreshing, or check with the front desk.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">My Attendance</h1>
        <p className="mt-1 text-sm text-white/45">{myRecords.length} visit{myRecords.length !== 1 ? "s" : ""} on file</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-5">
          {checkedIn ? <LogIn size={18} className="text-secondary" /> : <Clock size={18} className="text-white/40" />}
          <p className={`mt-2 font-display text-2xl tracking-wide ${checkedIn ? "text-secondary" : "text-white"}`}>
            {checkedIn ? "Checked In" : "Not In"}
          </p>
          <p className="mt-0.5 text-xs text-white/40">
            {checkedIn && activeRecord ? `Since ${fmtTime(activeRecord.checkIn)}` : "Today's Status"}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <Calendar size={18} className="text-accent" />
          <p className="mt-2 font-display text-2xl tracking-wide text-accent">{thisMonthCount}</p>
          <p className="mt-0.5 text-xs text-white/40">Visits This Month</p>
        </div>
        <div className="col-span-2 rounded-xl border border-line bg-card p-5 sm:col-span-1">
          <Clock size={18} className="text-purple-400" />
          <p className="mt-2 font-display text-2xl tracking-wide text-purple-400">{myRecords.length}</p>
          <p className="mt-0.5 text-xs text-white/40">All-Time Visits</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-line">
        <button onClick={() => setTab("recent")}
          className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${tab === "recent" ? "border-accent text-accent" : "border-transparent text-white/40 hover:text-white"}`}>
          Recent
        </button>
        <button onClick={() => setTab("history")}
          className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${tab === "history" ? "border-accent text-accent" : "border-transparent text-white/40 hover:text-white"}`}>
          By Date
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

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Date", "Check In", "Check Out", "Duration", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/40">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRecords.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-16 text-center text-white/30">
                  <Calendar size={32} className="mx-auto mb-3 opacity-30" />
                  <p>No attendance records {tab === "history" ? "for this date" : "yet"}</p>
                </td>
              </tr>
            ) : (
              displayRecords.map((r) => (
                <tr key={r.id} className="border-b border-line/50 last:border-b-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-white/60">{fmtDate(r.date)}</td>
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
