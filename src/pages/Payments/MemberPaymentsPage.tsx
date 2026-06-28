/**
 * MemberPaymentsPage
 * Member-facing payment history — read-only, scoped to the logged-in
 * member's own records (member.id === user.id, same linkage used
 * throughout the app for self-approved Member accounts).
 *
 * This is the page that should be mounted at /member/payments. It must
 * NOT be the Admin PaymentsPage (which lists every member's payments and
 * exposes Record/Edit/Delete actions) — that was a route-scoping bug,
 * not an intentional feature for Members.
 */
import { useMemo, useState } from "react";
import { CreditCard, Wallet, Search, X } from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";
import { usePayments } from "@context/PaymentsContext";
import type { PaymentStatus } from "@apptypes/payment";

const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const STATUS_STYLE: Record<PaymentStatus, string> = {
  Paid: "bg-secondary/10 text-secondary border-secondary/30",
  Pending: "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Overdue: "bg-red-400/10 text-red-400 border-red-400/30",
};

export default function MemberPaymentsPage() {
  const { user } = useAuthContext();
  const { members } = useMembers();
  const { payments } = usePayments();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "All">("All");

  const member = useMemo(() => members.find((m) => m.id === user?.id) ?? null, [members, user?.id]);

  const myPayments = useMemo(
    () => (member ? payments.filter((p) => p.memberId === member.id) : []).sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)),
    [payments, member]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myPayments.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.membershipPlan.toLowerCase().includes(q) ||
        (p.transactionRef && p.transactionRef.toLowerCase().includes(q))
      );
    });
  }, [myPayments, query, statusFilter]);

  const totalPaid = myPayments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);
  const balance = member ? Math.max(0, member.totalFees - member.amountPaid) : 0;
  const lastPayment = myPayments[0];

  if (!member) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center text-white/40">
        <CreditCard size={28} strokeWidth={1.5} />
        <p className="text-sm">We couldn't find your member profile yet. Try refreshing, or check with the front desk.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">My Payments</h1>
        <p className="mt-1 text-sm text-white/45">{myPayments.length} record{myPayments.length !== 1 ? "s" : ""} on file</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-5">
          <CreditCard size={18} className="text-accent" />
          <p className="mt-2 font-display text-2xl tracking-wide text-accent">{fmt(totalPaid)}</p>
          <p className="mt-0.5 text-xs text-white/40">Total Paid</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <Wallet size={18} className={balance > 0 ? "text-amber-400" : "text-secondary"} />
          <p className={`mt-2 font-display text-2xl tracking-wide ${balance > 0 ? "text-amber-400" : "text-secondary"}`}>
            {balance > 0 ? fmt(balance) : "Settled"}
          </p>
          <p className="mt-0.5 text-xs text-white/40">{balance > 0 ? "Balance Due" : "No Dues"}</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <CreditCard size={18} className="text-white/40" />
          <p className="mt-2 font-display text-2xl tracking-wide text-white">
            {lastPayment ? fmt(lastPayment.amount) : "—"}
          </p>
          <p className="mt-0.5 text-xs text-white/40">{lastPayment ? `Last paid ${fmtDate(lastPayment.paymentDate)}` : "No payments yet"}</p>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plan, reference…"
            className="w-full rounded-lg border border-line bg-card py-2.5 pl-9 pr-3 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50"
          />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={13} /></button>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Paid", "Pending", "Overdue"] as const).map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === s ? "bg-accent text-ink" : "bg-white/5 text-white/50 hover:text-white"}`}>
              {s}
            </button>
          ))}
        </div>
        <span className="text-sm text-white/40">{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Date", "Plan", "Amount", "Mode", "Reference", "Status"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-white/40">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-white/30">
                    <CreditCard size={32} className="mx-auto mb-3 opacity-30" />
                    <p>No payments found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="border-b border-line/50 last:border-b-0 hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 text-white/60">{fmtDate(p.paymentDate)}</td>
                    <td className="px-4 py-3 text-white/60">{p.membershipPlan}</td>
                    <td className="px-4 py-3 font-semibold text-secondary">{fmt(p.amount)}</td>
                    <td className="px-4 py-3 text-white/50">{p.paymentMode ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-white/40">{p.transactionRef || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${STATUS_STYLE[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
