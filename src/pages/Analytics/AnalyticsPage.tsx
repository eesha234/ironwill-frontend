/**
 * AnalyticsPage — IronWill Gym Analytics
 * ─────────────────────────────────────────────────────────────────────────────
 * Fully derived from live context data (Members, Payments, Attendance, Plans,
 * Trainers). No mock data. No external chart library — pure SVG + CSS.
 *
 * Sections:
 *  1. KPI header strip          — revenue, members, attendance, collection rate
 *  2. Revenue trend             — month-by-month bar chart (last 6 months)
 *  3. Membership breakdown      — plan distribution donut + table
 *  4. Member status             — Active / Expired / Trial / Suspended pie
 *  5. Attendance heatmap        — last 30 days, day-by-day bars
 *  6. Payment mode split        — Cash / UPI / Card / Bank Transfer
 *  7. Trainer workload          — member count per trainer
 *  8. Expiring soon             — members whose plan ends in next 14 days
 */

import { useMemo, useState } from "react";
import {
  Users, Calendar, IndianRupee,
  Activity, AlertTriangle,
  ChevronDown, ChevronUp, Dumbbell, CreditCard,
} from "lucide-react";
import { useMembers } from "@context/MembersContext";
import { usePayments } from "@context/PaymentsContext";
import { useAttendance } from "@context/AttendanceContext";
import { usePlans } from "@context/PlansContext";
import { useTrainers } from "@context/TrainersContext";
import type { Member } from "@apptypes/index";

/* ════════════════════════════════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════════════════════════════════ */
function fmt(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}
function fmtFull(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 0,
  }).format(n);
}
function isoToMonth(iso: string) {
  return iso.slice(0, 7); // "2025-06"
}
function monthLabel(ym: string) {
  const [y, m] = ym.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
}
function daysUntil(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}
function today() { return new Date().toISOString().split("T")[0]; }
function dateNDaysAgo(n: number) {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}
function lastNMonths(n: number): string[] {
  const months: string[] = [];
  const d = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const dd = new Date(d.getFullYear(), d.getMonth() - i, 1);
    months.push(`${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

/* ════════════════════════════════════════════════════════════════════════════
   SHARED UI ATOMS
════════════════════════════════════════════════════════════════════════════ */
interface CardProps { children: React.ReactNode; className?: string; title?: string; subtitle?: string }
function Card({ children, className = "", title, subtitle }: CardProps) {
  return (
    <div className={`bg-card rounded-2xl border border-line p-5 ${className}`}>
      {title && (
        <div className="mb-4">
          <h3 className="font-body font-semibold text-white text-sm">{title}</h3>
          {subtitle && <p className="text-white/35 text-xs font-body mt-0.5">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

interface KpiCardProps {
  label: string; value: string; sub?: string;
  accent: "cyan" | "green" | "amber" | "purple"; icon: React.ReactNode;
  delta?: { value: string; positive: boolean };
}
function KpiCard({ label, value, sub, accent, icon, delta }: KpiCardProps) {
  const map = {
    cyan:   { bg: "bg-accent/10", text: "text-accent", border: "border-accent/20", glow: "rgba(0,212,255,0.12)" },
    green:  { bg: "bg-secondary/10", text: "text-secondary", border: "border-secondary/20", glow: "rgba(0,193,106,0.12)" },
    amber:  { bg: "bg-amber-400/10", text: "text-amber-400", border: "border-amber-400/20", glow: "rgba(251,191,36,0.12)" },
    purple: { bg: "bg-purple-400/10", text: "text-purple-400", border: "border-purple-400/20", glow: "rgba(192,132,252,0.12)" },
  };
  const c = map[accent];
  return (
    <div
      className="relative bg-card rounded-2xl border border-line p-5 flex flex-col gap-3 overflow-hidden group hover:border-white/15 transition-all duration-300"
      style={{ boxShadow: `0 0 0 0 ${c.glow}` }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: `radial-gradient(circle at 80% 20%, ${c.glow} 0%, transparent 60%)` }} />
      <div className="flex items-start justify-between">
        <span className="text-xs font-body font-medium text-white/40 uppercase tracking-wider">{label}</span>
        <span className={`w-8 h-8 rounded-lg ${c.bg} ${c.text} flex items-center justify-center border ${c.border} shrink-0`}>
          {icon}
        </span>
      </div>
      <div>
        <p className={`font-display text-3xl tracking-wide ${c.text}`}>{value}</p>
        {sub && <p className="text-xs text-white/35 mt-1 font-body">{sub}</p>}
      </div>
      {delta && (
        <div className={`flex items-center gap-1 text-xs font-body font-medium ${delta.positive ? "text-secondary" : "text-red-400"}`}>
          {delta.positive ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {delta.value} vs last month
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   SVG BAR CHART
════════════════════════════════════════════════════════════════════════════ */
interface BarChartProps {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
}
function BarChart({ data, color = "#00D4FF", height = 120 }: BarChartProps) {
  const max = Math.max(...data.map(d => d.value), 1);
  const barW = 100 / data.length;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        <defs>
          <linearGradient id={`bar-grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.9" />
            <stop offset="100%" stopColor={color} stopOpacity="0.2" />
          </linearGradient>
        </defs>
        {data.map((d, i) => {
          const barH = (d.value / max) * (height - 10);
          const x = i * barW + barW * 0.15;
          const w = barW * 0.7;
          const y = height - barH;
          return (
            <g key={i}>
              <rect
                x={x} y={y} width={w} height={barH}
                rx="1.5"
                fill={`url(#bar-grad-${color.replace("#","")})`}
              />
            </g>
          );
        })}
      </svg>
      <div className="flex mt-1">
        {data.map((d, i) => (
          <div key={i} className="flex-1 text-center">
            <p className="text-[10px] font-body text-white/30 truncate">{d.label}</p>
            {d.value > 0 && <p className="text-[10px] font-body text-white/50 font-medium">{fmt(d.value)}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   SVG DONUT CHART
════════════════════════════════════════════════════════════════════════════ */
interface DonutSlice { label: string; value: number; color: string }
function DonutChart({ slices, total, centerLabel }: { slices: DonutSlice[]; total: number; centerLabel?: string }) {
  const r = 38; const cx = 50; const cy = 50;
  const circumference = 2 * Math.PI * r;
  let offset = 0;

  const segments = slices.map(s => {
    const frac = total > 0 ? s.value / total : 0;
    const dash = frac * circumference;
    const gap = circumference - dash;
    const seg = { ...s, frac, dash, gap, offset };
    offset += dash;
    return seg;
  });

  return (
    <div className="flex items-center gap-6">
      <div className="relative shrink-0" style={{ width: 100, height: 100 }}>
        <svg viewBox="0 0 100 100" width={100} height={100} style={{ transform: "rotate(-90deg)" }}>
          {total === 0 ? (
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={10} />
          ) : (
            segments.map((s, i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="none"
                stroke={s.color} strokeWidth={10}
                strokeDasharray={`${s.dash} ${s.gap}`}
                strokeDashoffset={-s.offset}
              />
            ))
          )}
        </svg>
        {centerLabel && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-body font-semibold text-white/70 text-center leading-tight">{centerLabel}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5 min-w-0">
        {slices.map((s, i) => (
          <div key={i} className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="text-xs font-body text-white/60 truncate">{s.label}</span>
            <span className="text-xs font-body font-semibold text-white ml-auto pl-2">{s.value}</span>
            {total > 0 && (
              <span className="text-[10px] font-body text-white/30 w-8 text-right shrink-0">
                {Math.round(s.value / total * 100)}%
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   ATTENDANCE HEATMAP (30-day mini bars)
════════════════════════════════════════════════════════════════════════════ */
function AttendanceHeatmap({ records }: { records: { date: string }[] }) {
  const days = useMemo(() => {
    const countsByDay: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = dateNDaysAgo(i);
      countsByDay[d] = 0;
    }
    records.forEach(r => { if (countsByDay[r.date] !== undefined) countsByDay[r.date]++; });
    return Object.entries(countsByDay).map(([date, count]) => ({ date, count }));
  }, [records]);

  const max = Math.max(...days.map(d => d.count), 1);

  return (
    <div className="flex items-end gap-0.5 h-14 w-full">
      {days.map(({ date, count }, i) => {
        const h = max > 0 ? Math.max(count / max, count > 0 ? 0.08 : 0) : 0;
        const d = new Date(date);
        const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        return (
          <div key={i} className="flex-1 flex flex-col justify-end relative group" style={{ height: 56 }}>
            <div
              className="w-full rounded-sm transition-all"
              style={{
                height: `${h * 100}%`,
                minHeight: count > 0 ? 3 : 1,
                background: count === 0
                  ? "rgba(255,255,255,0.06)"
                  : `rgba(0,212,255,${0.3 + h * 0.7})`,
              }}
            />
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-ink border border-line rounded px-1.5 py-0.5 text-[10px] font-body text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 transition-opacity">
              {label}: {count}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   EXPIRING SOON TABLE
════════════════════════════════════════════════════════════════════════════ */
function ExpiringSoon({ members }: { members: Member[] }) {
  const expiring = useMemo(() =>
    members
      .filter(m => m.membershipEnd && daysUntil(m.membershipEnd) <= 14 && daysUntil(m.membershipEnd) >= 0 && m.status === "Active")
      .sort((a, b) => new Date(a.membershipEnd).getTime() - new Date(b.membershipEnd).getTime())
      .slice(0, 8),
    [members]
  );

  if (expiring.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-white/25">
        <Activity size={24} className="mb-2" />
        <p className="text-xs font-body">No memberships expiring in next 14 days</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {expiring.map(m => {
        const days = daysUntil(m.membershipEnd);
        const urgent = days <= 3;
        return (
          <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-line hover:border-white/10 transition-colors">
            <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center shrink-0">
              <span className="text-xs font-display text-white/70">{m.name[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body font-medium text-white truncate">{m.name}</p>
              <p className="text-[11px] text-white/35 font-body">{m.planType || "—"}</p>
            </div>
            <div className={`shrink-0 text-right`}>
              <p className={`text-xs font-body font-semibold ${urgent ? "text-red-400" : "text-amber-400"}`}>
                {days === 0 ? "Today" : `${days}d`}
              </p>
              <p className="text-[10px] text-white/30 font-body">
                {new Date(m.membershipEnd).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════════════
   MAIN PAGE
════════════════════════════════════════════════════════════════════════════ */
export default function AnalyticsPage() {
  const { members } = useMembers();
  const { payments } = usePayments();
  const { records: attendanceRecords } = useAttendance();
  const { plans } = usePlans();
  const { trainers } = useTrainers();

  const [revenueWindow, setRevenueWindow] = useState<6 | 12>(6);

  /* ── Derived data ────────────────────────────────────────────────────── */
  const analytics = useMemo(() => {
    const todayStr = today();
    const thisMonth = todayStr.slice(0, 7);
    const lastMonth = (() => {
      const d = new Date(); d.setMonth(d.getMonth() - 1);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    })();

    // Revenue
    const paidPayments = payments.filter(p => p.status === "Paid");
    const totalRevenue = paidPayments.reduce((s, p) => s + p.amount, 0);
    const monthRevenue = paidPayments.filter(p => p.paymentDate.startsWith(thisMonth)).reduce((s, p) => s + p.amount, 0);
    const lastMonthRevenue = paidPayments.filter(p => p.paymentDate.startsWith(lastMonth)).reduce((s, p) => s + p.amount, 0);
    const revenueDelta = lastMonthRevenue > 0 ? ((monthRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : null;

    // Revenue by month (bar chart)
    const months = lastNMonths(revenueWindow);
    const revenueByMonth = months.map(ym => ({
      label: monthLabel(ym),
      value: paidPayments.filter(p => p.paymentDate.startsWith(ym)).reduce((s, p) => s + p.amount, 0),
    }));

    // Member stats
    const totalMembers = members.length;
    const activeMembers = members.filter(m => m.status === "Active").length;
    const expiredMembers = members.filter(m => m.status === "Expired").length;
    const trialMembers = members.filter(m => m.status === "Trial").length;
    const suspendedMembers = members.filter(m => m.status === "Suspended").length;

    const thisMonthNewMembers = members.filter(m => m.joinDate?.startsWith(thisMonth)).length;
    const lastMonthNewMembers = members.filter(m => m.joinDate?.startsWith(lastMonth)).length;
    const memberDelta = lastMonthNewMembers > 0 ? ((thisMonthNewMembers - lastMonthNewMembers) / lastMonthNewMembers * 100).toFixed(1) : null;

    // Attendance
    const todayAttendance = attendanceRecords.filter(r => r.date === todayStr).length;
    const thisMonthAttendance = attendanceRecords.filter(r => r.date.startsWith(thisMonth)).length;
    const lastMonthAttendance = attendanceRecords.filter(r => r.date.startsWith(lastMonth)).length;
    const attendanceDelta = lastMonthAttendance > 0 ? ((thisMonthAttendance - lastMonthAttendance) / lastMonthAttendance * 100).toFixed(1) : null;

    // Collection rate
    const totalBilled = members.reduce((s, m) => s + (m.totalFees || 0), 0);
    const totalPaid = members.reduce((s, m) => s + (m.amountPaid || 0), 0);
    const collectionRate = totalBilled > 0 ? Math.round(totalPaid / totalBilled * 100) : 0;

    // Plan distribution
    const planCounts: Record<string, number> = {};
    members.forEach(m => {
      if (m.planType) planCounts[m.planType] = (planCounts[m.planType] || 0) + 1;
    });
    const planColors = ["#00D4FF", "#00C16A", "#A78BFA", "#F59E0B", "#F87171", "#34D399"];
    const planSlices = Object.entries(planCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value], i) => ({ label, value, color: planColors[i % planColors.length] }));

    // Payment mode split
    const modeCounts: Record<string, number> = {};
    paidPayments.forEach(p => { const m = p.paymentMode || "Other"; modeCounts[m] = (modeCounts[m] || 0) + 1; });
    const modeColors: Record<string, string> = {
      "Cash": "#00C16A", "UPI": "#00D4FF", "Card": "#A78BFA",
      "Bank Transfer": "#F59E0B", "Other": "#6B7280",
    };
    const modeSlices = Object.entries(modeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, color: modeColors[label] || "#6B7280" }));

    // Trainer workload
    const trainerMemberCount: Record<string, number> = {};
    members.forEach(m => {
      if (m.trainerId && m.trainerName) {
        trainerMemberCount[m.trainerName] = (trainerMemberCount[m.trainerName] || 0) + 1;
      }
    });
    const unassigned = members.filter(m => !m.trainerId).length;
    const trainerWorkload = Object.entries(trainerMemberCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return {
      totalRevenue, monthRevenue, lastMonthRevenue, revenueDelta, revenueByMonth,
      totalMembers, activeMembers, expiredMembers, trialMembers, suspendedMembers,
      thisMonthNewMembers, memberDelta,
      todayAttendance, thisMonthAttendance, attendanceDelta,
      collectionRate, totalBilled, totalPaid,
      planSlices,
      modeSlices, modeCounts,
      trainerWorkload, unassigned,
    };
  }, [members, payments, attendanceRecords, plans, trainers, revenueWindow]);

  const memberStatusSlices = [
    { label: "Active", value: analytics.activeMembers, color: "#00C16A" },
    { label: "Expired", value: analytics.expiredMembers, color: "#F87171" },
    { label: "Trial", value: analytics.trialMembers, color: "#F59E0B" },
    { label: "Suspended", value: analytics.suspendedMembers, color: "#6B7280" },
  ].filter(s => s.value > 0);

  /* ── Render ──────────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-ink p-4 md:p-6 space-y-6">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-white">Analytics</h1>
          <p className="text-sm font-body text-white/40 mt-0.5">
            Gym-wide insights · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* ── KPI Strip ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          label="Monthly Revenue"
          value={fmt(analytics.monthRevenue)}
          sub={`Total: ${fmtFull(analytics.totalRevenue)}`}
          accent="cyan" icon={<IndianRupee size={14} />}
          delta={analytics.revenueDelta ? {
            value: `${analytics.revenueDelta}%`,
            positive: Number(analytics.revenueDelta) >= 0
          } : undefined}
        />
        <KpiCard
          label="Active Members"
          value={String(analytics.activeMembers)}
          sub={`${analytics.totalMembers} total · ${analytics.thisMonthNewMembers} joined this month`}
          accent="green" icon={<Users size={14} />}
          delta={analytics.memberDelta ? {
            value: `${analytics.memberDelta}%`,
            positive: Number(analytics.memberDelta) >= 0
          } : undefined}
        />
        <KpiCard
          label="Today's Attendance"
          value={String(analytics.todayAttendance)}
          sub={`${analytics.thisMonthAttendance} this month`}
          accent="purple" icon={<Calendar size={14} />}
          delta={analytics.attendanceDelta ? {
            value: `${analytics.attendanceDelta}%`,
            positive: Number(analytics.attendanceDelta) >= 0
          } : undefined}
        />
        <KpiCard
          label="Collection Rate"
          value={`${analytics.collectionRate}%`}
          sub={`${fmtFull(analytics.totalPaid)} of ${fmtFull(analytics.totalBilled)}`}
          accent="amber" icon={<CreditCard size={14} />}
        />
      </div>

      {/* ── Revenue Trend ──────────────────────────────────────────────── */}
      <Card title="Revenue Trend" subtitle={`Last ${revenueWindow} months`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
            {([6, 12] as const).map(w => (
              <button key={w}
                onClick={() => setRevenueWindow(w)}
                className={`px-3 py-1 rounded-md text-xs font-body font-medium transition-all ${
                  revenueWindow === w
                    ? "bg-accent/20 text-accent"
                    : "text-white/40 hover:text-white/60"
                }`}
              >{w}M</button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs font-body">
            <span className="text-white/35">This month</span>
            <span className="font-semibold text-accent">{fmtFull(analytics.monthRevenue)}</span>
          </div>
        </div>
        {analytics.revenueByMonth.every(r => r.value === 0) ? (
          <div className="flex items-center justify-center h-32 text-white/25 text-sm font-body">
            No payment data yet
          </div>
        ) : (
          <BarChart data={analytics.revenueByMonth} color="#00D4FF" height={130} />
        )}
      </Card>

      {/* ── Member Status + Plan Distribution ──────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Member Status" subtitle="By account standing">
          {analytics.totalMembers === 0 ? (
            <div className="flex items-center justify-center py-8 text-white/25 text-sm font-body">No members yet</div>
          ) : (
            <DonutChart
              slices={memberStatusSlices}
              total={analytics.totalMembers}
              centerLabel={`${analytics.totalMembers}\nTotal`}
            />
          )}
        </Card>

        <Card title="Plan Distribution" subtitle="Members per plan type">
          {analytics.planSlices.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-white/25 text-sm font-body">No plan data</div>
          ) : (
            <DonutChart
              slices={analytics.planSlices}
              total={analytics.totalMembers}
              centerLabel={`${analytics.planSlices.length}\nPlans`}
            />
          )}
        </Card>
      </div>

      {/* ── Attendance Heatmap ─────────────────────────────────────────── */}
      <Card title="Attendance — Last 30 Days" subtitle="Daily check-in count">
        {attendanceRecords.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-white/25 text-sm font-body">No attendance data</div>
        ) : (
          <>
            <AttendanceHeatmap records={attendanceRecords} />
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-line">
              <span className="text-xs font-body text-white/30">Hover a bar for details</span>
              <div className="flex items-center gap-3 text-xs font-body text-white/40">
                <span>Low <span className="inline-block w-3 h-2 rounded-sm align-middle" style={{background:"rgba(0,212,255,0.3)"}} /></span>
                <span>High <span className="inline-block w-3 h-2 rounded-sm align-middle" style={{background:"rgba(0,212,255,1)"}} /></span>
              </div>
            </div>
          </>
        )}
      </Card>

      {/* ── Payment Mode + Trainer Workload ───────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Payment Modes" subtitle="Paid transactions only">
          {analytics.modeSlices.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-white/25 text-sm font-body">No payment data</div>
          ) : (
            <DonutChart
              slices={analytics.modeSlices}
              total={analytics.modeSlices.reduce((s, m) => s + m.value, 0)}
              centerLabel="Modes"
            />
          )}
        </Card>

        <Card title="Trainer Workload" subtitle="Active members per trainer">
          {analytics.trainerWorkload.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-white/25 text-sm font-body">
              <div className="text-center">
                <Dumbbell size={20} className="mx-auto mb-2 opacity-40" />
                <p>No trainer assignments yet</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {analytics.trainerWorkload.map(([name, count]) => {
                const max = analytics.trainerWorkload[0][1];
                const pct = Math.round(count / max * 100);
                return (
                  <div key={name} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-white/8 flex items-center justify-center shrink-0">
                      <span className="text-xs font-display text-white/60">{name[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-body text-white/70 truncate">{name}</span>
                        <span className="text-xs font-body font-semibold text-white ml-2 shrink-0">{count}</span>
                      </div>
                      <div className="h-1 rounded-full bg-white/8">
                        <div className="h-full rounded-full bg-secondary" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
              {analytics.unassigned > 0 && (
                <div className="mt-1 pt-2 border-t border-line">
                  <p className="text-xs font-body text-white/30">{analytics.unassigned} member{analytics.unassigned !== 1 ? "s" : ""} unassigned</p>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* ── Expiring Soon ─────────────────────────────────────────────── */}
      <Card
        title="Expiring Soon"
        subtitle="Active memberships ending within 14 days"
      >
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={13} className="text-amber-400" />
          <span className="text-xs font-body text-amber-400">
            {members.filter(m => m.membershipEnd && daysUntil(m.membershipEnd) <= 14 && daysUntil(m.membershipEnd) >= 0 && m.status === "Active").length} members need renewal
          </span>
        </div>
        <ExpiringSoon members={members} />
      </Card>

    </div>
  );
}
