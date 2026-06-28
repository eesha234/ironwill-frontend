/**
 * MemberDashboardPage
 * Overview screen for the Member role. Only reachable once accountStatus
 * is "Approved" (or "Trial" if Admin has trial access enabled).
 *
 * Reads the member's own record from MembersContext via member.id === the
 * logged-in user's id (see MembersContext.addMemberFromAccount, which links
 * a self-approved Member account 1:1 with its AuthUser.id — the same
 * pattern TrainerDashboardPage relies on for trainerId matching).
 *
 * Payment and attendance history are pulled from PaymentsContext /
 * AttendanceContext, filtered by memberId. Both contexts are fully built
 * out (used by the Admin Payments/Attendance pages), so this view reflects
 * real, persisted records — not placeholder data.
 */
import { useMemo } from "react";
import {
  Phone, Mail, Calendar, CreditCard, Clock, LogIn, LogOut,
  Dumbbell, AlertCircle, CheckCircle2, Wallet,
} from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";
import { usePayments } from "@context/PaymentsContext";
import { useAttendance } from "@context/AttendanceContext";
import type { Member } from "@apptypes/index";

/* ─── helpers ─── */
const fmtCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const fmtDate = (iso: string) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });

const fmtDuration = (min: number | null) => {
  if (!min) return "—";
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h ${min % 60}m`;
};

function daysRemaining(endIso: string): number | null {
  if (!endIso) return null;
  const end = new Date(endIso);
  const today = new Date();
  end.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return Math.round((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

const MEMBER_STATUS_STYLE: Record<Member["status"], string> = {
  Active: "text-secondary bg-secondary/10 border-secondary/25",
  Trial: "text-accent bg-accent/10 border-accent/25",
  Expired: "text-red-400 bg-red-400/10 border-red-400/25",
  Suspended: "text-white/50 bg-white/5 border-line",
};

const PAYMENT_STATUS_STYLE: Record<string, string> = {
  Paid: "bg-secondary/10 text-secondary border-secondary/30",
  Pending: "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Overdue: "bg-red-400/10 text-red-400 border-red-400/30",
};

const ATTENDANCE_STATUS_STYLE: Record<string, string> = {
  Present: "bg-secondary/10 text-secondary border-secondary/30",
  Late: "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Absent: "bg-white/5 text-white/40 border-line",
};

function Avatar({ name, photo }: { name: string; photo?: string | null }) {
  if (photo) {
    return <img src={photo} alt={name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />;
  }
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/30 to-accent/10 font-display text-lg text-accent">
      {initials}
    </div>
  );
}

export default function MemberDashboardPage() {
  const { user } = useAuthContext();
  const { members } = useMembers();
  const { payments } = usePayments();
  const { records, isCheckedIn, getActiveRecord } = useAttendance();

  const member = useMemo(
    () => members.find((m) => m.id === user?.id) ?? null,
    [members, user?.id]
  );

  const myPayments = useMemo(
    () =>
      member
        ? payments.filter((p) => p.memberId === member.id).sort((a, b) => b.paymentDate.localeCompare(a.paymentDate))
        : [],
    [payments, member]
  );

  const myAttendance = useMemo(
    () =>
      member
        ? records.filter((r) => r.memberId === member.id).sort((a, b) => b.checkIn.localeCompare(a.checkIn)).slice(0, 10)
        : [],
    [records, member]
  );

  const balance = member ? Math.max(0, member.totalFees - member.amountPaid) : 0;
  const remaining = member ? daysRemaining(member.membershipEnd) : null;
  const checkedIn = member ? isCheckedIn(member.id) : false;
  const activeRecord = member ? getActiveRecord(member.id) : undefined;

  // Defensive fallback — should be rare, since approval wires up the
  // member record before this route becomes reachable.
  if (!member) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 py-24 text-center text-white/40">
        <AlertCircle size={28} strokeWidth={1.5} />
        <p className="text-sm">
          We couldn't find your member profile yet. If you just got approved, try refreshing — otherwise reach out to the front desk.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar name={member.name} photo={member.photo} />
          <div>
            <h1 className="font-display text-2xl tracking-wide text-white">
              Welcome back, <span className="text-accent">{member.name.split(" ")[0]}</span>
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-white/45">
              <span className="inline-flex items-center gap-1"><Phone size={11} /> {member.phone}</span>
              {member.email && <span className="inline-flex items-center gap-1"><Mail size={11} /> {member.email}</span>}
            </p>
          </div>
        </div>
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${MEMBER_STATUS_STYLE[member.status]}`}>
          {member.status}
        </span>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-card p-5">
          <Dumbbell size={18} className="text-accent" />
          <p className="mt-2 truncate font-display text-lg tracking-wide text-accent">{member.planType || "—"}</p>
          <p className="mt-0.5 text-xs text-white/40">Current Plan</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <Wallet size={18} className={balance > 0 ? "text-amber-400" : "text-secondary"} />
          <p className={`mt-2 font-display text-lg tracking-wide ${balance > 0 ? "text-amber-400" : "text-secondary"}`}>
            {balance > 0 ? fmtCurrency(balance) : "Settled"}
          </p>
          <p className="mt-0.5 text-xs text-white/40">{balance > 0 ? "Balance Due" : "No Dues"}</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <Calendar size={18} className="text-purple-400" />
          <p className="mt-2 font-display text-lg tracking-wide text-purple-400">
            {remaining === null ? "—" : remaining < 0 ? "Expired" : `${remaining}d`}
          </p>
          <p className="mt-0.5 text-xs text-white/40">{remaining !== null && remaining >= 0 ? "Days Remaining" : "Membership"}</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          {checkedIn ? <LogIn size={18} className="text-secondary" /> : <LogOut size={18} className="text-white/40" />}
          <p className={`mt-2 font-display text-lg tracking-wide ${checkedIn ? "text-secondary" : "text-white/60"}`}>
            {checkedIn ? "Checked In" : "Not In"}
          </p>
          <p className="mt-0.5 text-xs text-white/40">
            {checkedIn && activeRecord ? `Since ${fmtTime(activeRecord.checkIn)}` : "Today's Status"}
          </p>
        </div>
      </div>

      {/* Membership details */}
      <div className="rounded-xl border border-line bg-card p-5">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-white/40">Membership Details</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-white/30">Trainer</p>
            <p className="mt-1 text-sm font-medium text-white">{member.trainerName || "Not assigned"}</p>
          </div>
          <div>
            <p className="text-xs text-white/30">Start Date</p>
            <p className="mt-1 text-sm font-medium text-white">{fmtDate(member.membershipStart)}</p>
          </div>
          <div>
            <p className="text-xs text-white/30">End Date</p>
            <p className="mt-1 text-sm font-medium text-white">{fmtDate(member.membershipEnd)}</p>
          </div>
          <div>
            <p className="text-xs text-white/30">Total Fees</p>
            <p className="mt-1 text-sm font-medium text-white">{fmtCurrency(member.totalFees)}</p>
          </div>
        </div>
      </div>

      {/* Payment history */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">Payment History</p>
        {myPayments.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line py-12 text-white/30">
            <CreditCard size={28} strokeWidth={1.25} />
            <p className="text-sm">No payments recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    {["Date", "Plan", "Amount", "Mode", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/40">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myPayments.map((p) => (
                    <tr key={p.id} className="border-b border-line/50 last:border-b-0">
                      <td className="px-4 py-3 text-white/60">{fmtDate(p.paymentDate)}</td>
                      <td className="px-4 py-3 text-white/60">{p.membershipPlan}</td>
                      <td className="px-4 py-3 font-semibold text-secondary">{fmtCurrency(p.amount)}</td>
                      <td className="px-4 py-3 text-white/50">{p.paymentMode ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${PAYMENT_STATUS_STYLE[p.status]}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Attendance history */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-white/40">Recent Attendance</p>
        {myAttendance.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line py-12 text-white/30">
            <Clock size={28} strokeWidth={1.25} />
            <p className="text-sm">No check-ins recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    {["Date", "Check In", "Check Out", "Duration", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/40">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {myAttendance.map((r) => (
                    <tr key={r.id} className="border-b border-line/50 last:border-b-0">
                      <td className="px-4 py-3 text-white/60">{fmtDate(r.date)}</td>
                      <td className="px-4 py-3 text-secondary">{fmtTime(r.checkIn)}</td>
                      <td className="px-4 py-3 text-white/60">
                        {r.checkOut ? fmtTime(r.checkOut) : <span className="animate-pulse text-xs text-amber-400">● Still in</span>}
                      </td>
                      <td className="px-4 py-3 text-white/50">{fmtDuration(r.duration)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs ${ATTENDANCE_STATUS_STYLE[r.status]}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Quick footer note */}
      <div className="flex items-center gap-2 rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-xs text-white/35">
        <CheckCircle2 size={13} className="shrink-0 text-white/25" />
        Check-ins are recorded at the front desk. Contact staff if anything here looks off.
      </div>
    </div>
  );
}
