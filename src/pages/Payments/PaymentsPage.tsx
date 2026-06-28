import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  Plus, Search, Filter, Edit2, Trash2, ChevronDown,
  CreditCard, DollarSign, Clock, AlertTriangle, X,
} from "lucide-react";
import { usePayments } from "@context/PaymentsContext";
import { useMembers } from "@context/MembersContext";
import { Modal, ConfirmDialog } from "@components/common";
import type { Member } from "@apptypes/member";
import type { Payment, NewPaymentInput, PaymentMode, PaymentStatus } from "@apptypes/payment";

/* ─── helpers ─── */
const fmt = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const STATUS_STYLE: Record<PaymentStatus, string> = {
  Paid:    "bg-secondary/10 text-secondary border-secondary/30",
  Pending: "bg-amber-400/10 text-amber-400 border-amber-400/30",
  Overdue: "bg-red-400/10 text-red-400 border-red-400/30",
};

const PAYMENT_MODES: PaymentMode[] = ["Cash", "UPI", "Card", "Bank Transfer", "Other"];
const PLAN_OPTIONS = ["Daily", "Monthly", "Quarterly", "Half-yearly", "Annual"];

/* ─── Member Search Dropdown ─── */
function MemberSearchDropdown({
  members, value, onChange, error,
}: {
  members: Member[];
  value: string;
  onChange: (memberId: string) => void;
  error?: string;
}) {
  const selected = members.find((m) => m.id === value);
  const [search, setSearch] = useState(selected?.name ?? "");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearch(selected?.name ?? "");
  }, [value, selected?.name]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members.slice(0, 8);
    return members.filter(
      (m) => m.name.toLowerCase().includes(q) || m.phone.includes(q)
    ).slice(0, 8);
  }, [search, members]);

  const handleSelect = (m: Member) => {
    onChange(m.id);
    setSearch(m.name);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setSearch("");
    setOpen(false);
  };

  const inputCls = `w-full bg-white/5 border ${error ? "border-red-400/60" : "border-line"} rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-accent/50 transition-colors pr-8`;

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
        <input
          className={`${inputCls} pl-9`}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setOpen(true); if (!e.target.value) onChange(""); }}
          onFocus={() => setOpen(true)}
          placeholder="Search by name or phone…"
          autoComplete="off"
        />
        {(search || value) && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {open && filtered.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-ink-raised border border-line rounded-xl overflow-hidden z-50 shadow-premium">
          {filtered.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelect(m)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 transition-colors text-left ${m.id === value ? "bg-accent/10" : ""}`}
            >
              {/* Avatar */}
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent/30 to-accent/10 text-accent flex items-center justify-center text-[10px] font-bold shrink-0">
                {m.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{m.name}</p>
                <p className="text-xs text-white/40">{m.phone} · {m.planType || "No plan"}</p>
              </div>
              {m.id === value && (
                <span className="text-accent text-xs shrink-0">✓</span>
              )}
            </button>
          ))}
        </div>
      )}

      {open && filtered.length === 0 && search.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-ink-raised border border-line rounded-xl z-50 shadow-premium px-3 py-4 text-center">
          <p className="text-sm text-white/30">No members found</p>
        </div>
      )}
    </div>
  );
}

/* ─── Payment Form ─── */
interface PaymentFormProps {
  initial?: Payment | null;
  onSave: (input: NewPaymentInput) => void;
  onClose: () => void;
}

function PaymentForm({ initial, onSave, onClose }: PaymentFormProps) {
  const { members } = useMembers();
  const activeMembers = members.filter((m) => m.status === "Active" || m.status === "Trial");

  const [form, setForm] = useState<NewPaymentInput>({
    memberId:       initial?.memberId ?? "",
    memberName:     initial?.memberName ?? "",
    membershipPlan: initial?.membershipPlan ?? "",
    amount:         initial?.amount ?? 0,
    paymentDate:    initial?.paymentDate ?? new Date().toISOString().split("T")[0],
    paymentMode:    initial?.paymentMode ?? null,
    transactionRef: initial?.transactionRef ?? "",
    status:         initial?.status ?? "Paid",
    notes:          initial?.notes ?? "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleMemberChange = (memberId: string) => {
    const member = members.find((m) => m.id === memberId);
    setForm((f) => ({
      ...f,
      memberId,
      memberName: member?.name ?? "",
      membershipPlan: member?.planType ?? f.membershipPlan,
      amount: member ? Math.max(0, member.totalFees - member.amountPaid) : f.amount,
    }));
    if (memberId) setErrors((e) => ({ ...e, memberId: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.memberId) e.memberId = "Select a member";
    if (!form.amount || form.amount <= 0) e.amount = "Enter a valid amount";
    if (!form.paymentDate) e.paymentDate = "Select date";
    if (!form.membershipPlan) e.membershipPlan = "Select plan";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSave(form);
  };

  const field = (label: string, key: keyof NewPaymentInput, el: React.ReactNode) => (
    <div>
      <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">{label}</label>
      {el}
      {errors[key] && <p className="text-xs text-red-400 mt-1">{errors[key]}</p>}
    </div>
  );

  const inputCls = "w-full bg-white/5 border border-line rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-accent/50 transition-colors";
  const selectCls = `${inputCls} cursor-pointer`;

  const selectedMember = members.find((m) => m.id === form.memberId);
  const balance = selectedMember ? selectedMember.totalFees - selectedMember.amountPaid : 0;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Member search */}
      <div>
        <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Member</label>
        <MemberSearchDropdown
          members={activeMembers}
          value={form.memberId}
          onChange={handleMemberChange}
          error={errors.memberId}
        />
        {errors.memberId && <p className="text-xs text-red-400 mt-1">{errors.memberId}</p>}
      </div>

      {/* Member balance info */}
      {form.memberId && selectedMember && (
        <div className="bg-accent/5 border border-accent/20 rounded-lg p-3 text-xs flex gap-4 flex-wrap">
          <span className="text-white/50">Total Fees: <span className="text-white font-medium">{fmt(selectedMember.totalFees)}</span></span>
          <span className="text-white/50">Paid: <span className="text-secondary font-medium">{fmt(selectedMember.amountPaid)}</span></span>
          <span className="text-white/50">Balance: <span className="text-amber-400 font-medium">{fmt(balance)}</span></span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {field("Membership Plan", "membershipPlan",
          <select className={selectCls} value={form.membershipPlan} onChange={(e) => setForm((f) => ({ ...f, membershipPlan: e.target.value }))}>
            <option value="">-- Select Plan --</option>
            {PLAN_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        )}
        {field("Amount (₹)", "amount",
          <input type="number" className={inputCls} value={form.amount || ""} onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))} placeholder="0" min={0} />
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {field("Payment Date", "paymentDate",
          <input type="date" className={inputCls} value={form.paymentDate} onChange={(e) => setForm((f) => ({ ...f, paymentDate: e.target.value }))} />
        )}
        {field("Payment Mode", "paymentMode",
          <select className={selectCls} value={form.paymentMode ?? ""} onChange={(e) => setForm((f) => ({ ...f, paymentMode: e.target.value as PaymentMode || null }))}>
            <option value="">-- Select Mode --</option>
            {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {field("Payment Status", "status",
          <select className={selectCls} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as PaymentStatus }))}>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        )}
        {field("Transaction Reference", "transactionRef",
          <input type="text" className={inputCls} value={form.transactionRef} onChange={(e) => setForm((f) => ({ ...f, transactionRef: e.target.value }))} placeholder="Optional" />
        )}
      </div>

      {field("Notes", "notes",
        <textarea className={`${inputCls} resize-none`} rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." />
      )}

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-line text-white/60 text-sm hover:bg-white/5 transition-colors">Cancel</button>
        <button type="submit" className="flex-1 py-2.5 rounded-lg bg-accent text-ink font-semibold text-sm hover:bg-accent/90 transition-colors">
          {initial ? "Update Payment" : "Record Payment"}
        </button>
      </div>
    </form>
  );
}

/* ─── Main Page ─── */
export default function PaymentsPage() {
  const { payments, addPayment, updatePayment, deletePayment, totalRevenue, monthlyRevenue, pendingCount, overdueCount } = usePayments();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "All">("All");
  const [modeFilter, setModeFilter] = useState<PaymentMode | "All">("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Payment | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Payment | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (modeFilter !== "All" && p.paymentMode !== modeFilter) return false;
      if (!q) return true;
      return (
        p.memberName.toLowerCase().includes(q) ||
        p.membershipPlan.toLowerCase().includes(q) ||
        (p.transactionRef && p.transactionRef.toLowerCase().includes(q))
      );
    });
  }, [payments, query, statusFilter, modeFilter]);

  const handleSave = useCallback((input: NewPaymentInput) => {
    if (editTarget) { updatePayment(editTarget.id, input); setEditTarget(null); }
    else addPayment(input);
    setFormOpen(false);
  }, [editTarget, addPayment, updatePayment]);

  const openEdit = (p: Payment) => { setEditTarget(p); setFormOpen(true); };

  const statCards = [
    { label: "Total Revenue", value: fmt(totalRevenue), icon: DollarSign, accent: "cyan" as const, sub: "All time paid" },
    { label: "Monthly Revenue", value: fmt(monthlyRevenue), icon: CreditCard, accent: "green" as const, sub: "This month" },
    { label: "Pending", value: pendingCount, icon: Clock, accent: "amber" as const, sub: "Awaiting payment" },
    { label: "Overdue", value: overdueCount, icon: AlertTriangle, accent: "red" as const, sub: "Requires attention" },
  ];

  const accentMap = {
    cyan:  { bg: "bg-accent/10", text: "text-accent", border: "border-accent/20" },
    green: { bg: "bg-secondary/10", text: "text-secondary", border: "border-secondary/20" },
    amber: { bg: "bg-amber-400/10", text: "text-amber-400", border: "border-amber-400/20" },
    red:   { bg: "bg-red-400/10", text: "text-red-400", border: "border-red-400/20" },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-white">Payments</h1>
          <p className="text-sm text-white/40 mt-0.5">{payments.length} total records</p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setFormOpen(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-accent text-ink font-semibold text-sm rounded-lg hover:bg-accent/90 transition-colors"
        >
          <Plus size={16} /> Record Payment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((c) => {
          const col = accentMap[c.accent];
          return (
            <div key={c.label} className="bg-card rounded-xl border border-line p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/40 uppercase tracking-wider">{c.label}</span>
                <span className={`w-7 h-7 rounded-lg ${col.bg} ${col.text} border ${col.border} flex items-center justify-center`}>
                  <c.icon size={14} />
                </span>
              </div>
              <p className={`font-display text-2xl tracking-wide ${col.text}`}>{c.value}</p>
              <p className="text-xs text-white/30">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search member, plan, reference…"
            className="w-full pl-9 pr-3 py-2.5 bg-card border border-line rounded-lg text-sm text-white placeholder-white/30 focus:outline-none focus:border-accent/50"
          />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={13} /></button>}
        </div>

        <div className="relative">
          <button onClick={() => setFilterOpen(!filterOpen)} className="flex items-center gap-2 px-3 py-2.5 bg-card border border-line rounded-lg text-sm text-white/60 hover:text-white hover:border-white/15">
            <Filter size={14} /> Filters <ChevronDown size={13} className={filterOpen ? "rotate-180" : ""} />
          </button>
          {filterOpen && (
            <div className="absolute top-full right-0 mt-1 w-56 bg-card border border-line rounded-xl shadow-premium p-3 z-20 space-y-3">
              <div>
                <p className="text-xs text-white/40 mb-1.5 uppercase tracking-wider">Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", "Paid", "Pending", "Overdue"] as const).map((s) => (
                    <button key={s} onClick={() => setStatusFilter(s)} className={`px-2.5 py-1 rounded-full text-xs transition-colors ${statusFilter === s ? "bg-accent text-ink font-semibold" : "bg-white/5 text-white/50 hover:text-white"}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-white/40 mb-1.5 uppercase tracking-wider">Mode</p>
                <div className="flex flex-wrap gap-1.5">
                  {(["All", ...PAYMENT_MODES] as const).map((m) => (
                    <button key={m} onClick={() => setModeFilter(m as any)} className={`px-2.5 py-1 rounded-full text-xs transition-colors ${modeFilter === m ? "bg-accent text-ink font-semibold" : "bg-white/5 text-white/50 hover:text-white"}`}>{m}</button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <span className="text-sm text-white/40">{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Member", "Plan", "Amount", "Date", "Mode", "Ref", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-medium text-white/40 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-white/30">
                    <CreditCard size={32} className="mx-auto mb-3 opacity-30" />
                    <p>No payments found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="border-b border-line/50 hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-medium text-white">{p.memberName}</td>
                    <td className="py-3 px-4 text-white/60">{p.membershipPlan}</td>
                    <td className="py-3 px-4 text-secondary font-semibold">{fmt(p.amount)}</td>
                    <td className="py-3 px-4 text-white/50">{fmtDate(p.paymentDate)}</td>
                    <td className="py-3 px-4 text-white/50">{p.paymentMode ?? "—"}</td>
                    <td className="py-3 px-4 text-white/40 font-mono text-xs">{p.transactionRef || "—"}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs border ${STATUS_STYLE[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded text-white/40 hover:text-accent hover:bg-accent/10 transition-colors"><Edit2 size={13} /></button>
                        <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded text-white/40 hover:text-red-400 hover:bg-red-400/10 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditTarget(null); }} title={editTarget ? "Edit Payment" : "Record Payment"} maxWidth="max-w-lg">
        <PaymentForm initial={editTarget} onSave={handleSave} onClose={() => { setFormOpen(false); setEditTarget(null); }} />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Payment"
        message={`Delete payment of ${deleteTarget ? fmt(deleteTarget.amount) : ""} for ${deleteTarget?.memberName}? This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={() => { if (deleteTarget) deletePayment(deleteTarget.id); setDeleteTarget(null); }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
