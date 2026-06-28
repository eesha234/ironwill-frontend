import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@routes/paths";
import { useMembers } from "@context/MembersContext";
import { useTrainers } from "@context/TrainersContext";
import { usePayments } from "@context/PaymentsContext";
import { useAttendance } from "@context/AttendanceContext";
import { usePlans } from "@context/PlansContext";
import type { Member } from "@apptypes/index";
import type { Payment } from "@apptypes/payment";
import type { AttendanceRecord } from "@apptypes/attendance";

/* ─────────────────────────────────────────────────────────────────── */
/*  Helpers                                                            */
/* ─────────────────────────────────────────────────────────────────── */
function fmt(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
}
function daysUntil(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
}
function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}
function today(): string {
  return new Date().toISOString().split("T")[0];
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Sub-components                                                     */
/* ─────────────────────────────────────────────────────────────────── */

interface StatCardProps {
  label: string; value: string | number; sub?: string;
  accent?: "cyan" | "green" | "amber" | "red" | "purple"; icon: React.ReactNode;
}
function StatCard({ label, value, sub, accent = "cyan", icon }: StatCardProps) {
  const accentMap = {
    cyan:   { bg: "bg-accent/10",    text: "text-accent",    border: "border-accent/20" },
    green:  { bg: "bg-secondary/10", text: "text-secondary", border: "border-secondary/20" },
    amber:  { bg: "bg-amber-400/10", text: "text-amber-400", border: "border-amber-400/20" },
    red:    { bg: "bg-red-400/10",   text: "text-red-400",   border: "border-red-400/20" },
    purple: { bg: "bg-purple-400/10",text: "text-purple-400",border: "border-purple-400/20" },
  };
  const c = accentMap[accent];
  return (
    <div className="relative bg-card rounded-xl border border-line p-5 flex flex-col gap-3 overflow-hidden group hover:border-white/15 transition-colors">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: "radial-gradient(circle at 80% 20%, rgba(255,255,255,0.02) 0%, transparent 60%)" }} />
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
    </div>
  );
}

interface QuickActionProps { label: string; emoji: string; onClick: () => void; accent?: string }
function QuickAction({ label, emoji, onClick, accent = "hover:border-accent/40 hover:bg-accent/5" }: QuickActionProps) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-line ${accent} transition-all text-left group`}>
      <span className="text-xl">{emoji}</span>
      <span className="text-sm font-body font-medium text-white/70 group-hover:text-white transition-colors">{label}</span>
    </button>
  );
}

function SectionHead({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <h2 className="text-sm font-body font-semibold text-white">{title}</h2>
        {count !== undefined && (
          <span className="text-xs font-medium text-white/40 bg-white/5 px-2 py-0.5 rounded-full">{count}</span>
        )}
      </div>
    </div>
  );
}

function Badge({ label }: { label: string }) {
  const map: Record<string, string> = {
    Active:   "text-secondary bg-secondary/10 border-secondary/20",
    Expired:  "text-red-400 bg-red-400/10 border-red-400/20",
    Trial:    "text-amber-400 bg-amber-400/10 border-amber-400/20",
    Suspended:"text-white/40 bg-white/5 border-white/10",
    Paid:     "text-secondary bg-secondary/10 border-secondary/20",
    Pending:  "text-amber-400 bg-amber-400/10 border-amber-400/20",
    Overdue:  "text-red-400 bg-red-400/10 border-red-400/20",
  };
  return (
    <span className={`text-[10px] font-medium font-body px-2 py-0.5 rounded-full border ${map[label] ?? "text-white/50 bg-white/5 border-white/10"}`}>
      {label}
    </span>
  );
}

function Avatar({ name, size = "sm" }: { name: string; size?: "sm" | "md" }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const sz = size === "sm" ? "w-7 h-7 text-[10px]" : "w-9 h-9 text-xs";
  const colors = ["from-accent/30 to-accent/10 text-accent", "from-secondary/30 to-secondary/10 text-secondary",
    "from-purple-400/30 to-purple-400/10 text-purple-300", "from-amber-400/30 to-amber-400/10 text-amber-300"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`${sz} rounded-lg bg-gradient-to-br ${color} flex items-center justify-center font-bold shrink-0`}>
      {initials}
    </div>
  );
}

/* ── Generic Modal Shell ── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-ink-raised border border-line rounded-2xl w-full max-w-md shadow-premium animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line sticky top-0 bg-ink-raised z-10">
          <h3 className="text-sm font-body font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-lg leading-none">✕</button>
        </div>
        <div className="px-6 py-5 space-y-4">{children}</div>
      </div>
    </div>
  );
}

/* ── Reusable field components ── */
interface FieldProps {
  label: string; value: string;
  onChange: (v: string) => void;
  type?: string; placeholder?: string; required?: boolean;
}
function Field({ label, value, onChange, type = "text", placeholder, required }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-white/50 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-accent/50 transition-colors" />
    </div>
  );
}

interface SelectFieldProps {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; required?: boolean;
}
function SelectField({ label, value, onChange, options, required }: SelectFieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-white/50 mb-1.5">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-accent/50 transition-colors appearance-none">
        <option value="" disabled>Select…</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

/* ── Success toast ── */
function Toast({ msg }: { msg: string }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] bg-secondary text-ink text-sm font-semibold font-body px-5 py-3 rounded-xl shadow-premium animate-fade-up flex items-center gap-2">
      <span>✓</span> {msg}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Modal: Add Member                                                  */
/* ─────────────────────────────────────────────────────────────────── */
function AddMemberModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (name: string) => void }) {
  const { addMember } = useMembers();
  const { plans } = usePlans();
  const { trainers } = useTrainers();

  const activePlans = plans.filter(p => p.active);
  const activeTrainers = trainers.filter(t => (t.role === "Trainer" || t.role === "Head Trainer") && t.status === "Active");

  const [form, setForm] = useState({
    name: "", phone: "", email: "", gender: "" as "M" | "F" | "O" | "",
    planId: "", durationDays: 30,
    paymentMode: "" as "Cash" | "UPI" | "Card" | "Bank Transfer" | "Other" | "",
    totalFees: "", amountPaid: "", trainerId: "",
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedPlan = activePlans.find(p => p.id === form.planId);
  const selectedTrainer = activeTrainers.find(t => t.id === form.trainerId);

  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = useCallback(() => {
    if (!form.name.trim()) { setErr("Name is required"); return; }
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) { setErr("Valid 10-digit phone required"); return; }
    if (!form.planId) { setErr("Select a plan"); return; }
    if (!form.gender) { setErr("Select gender"); return; }
    setErr(""); setLoading(true);

    const fees = parseFloat(form.totalFees) || selectedPlan?.price || 0;
    const paid = parseFloat(form.amountPaid) || 0;
    const dur = selectedPlan?.duration ?? form.durationDays;

    addMember({
      photo: null, name: form.name.trim(), phone: form.phone.trim(),
      altPhone: "", email: form.email.trim(), address: "", dateOfBirth: "",
      gender: form.gender as "M" | "F" | "O",
      emergencyContact: "", planId: form.planId,
      planType: selectedPlan?.name ?? "",
      trainerId: form.trainerId || null,
      trainerName: selectedTrainer?.name ?? "",
      membershipStart: today(),
      membershipEnd: addDays(dur),
      dueDate: addDays(dur),
      totalFees: fees, amountPaid: paid,
      paymentMode: form.paymentMode || "",
      personalTrainingEnrolled: !!form.trainerId,
      medicalNotes: "", status: "Active", accountStatus: "Approved",
      age: 0, weight: 0, height: 0, goal: "",
      biometricId: "", deviceUserId: "", notes: "",
      trainer: selectedTrainer?.name ?? "", paidAmount: paid,
    });
    setLoading(false);
    onSuccess(form.name.trim());
  }, [form, addMember, selectedPlan, selectedTrainer, onSuccess]);

  return (
    <Modal title="Add New Member" onClose={onClose}>
      <Field label="Full Name" value={form.name} onChange={set("name")} placeholder="e.g. Rahul Desai" required />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" value={form.phone} onChange={set("phone")} type="tel" placeholder="10-digit" required />
        <SelectField label="Gender" value={form.gender} onChange={set("gender")} required
          options={[{ value: "M", label: "Male" }, { value: "F", label: "Female" }, { value: "O", label: "Other" }]} />
      </div>
      <Field label="Email" value={form.email} onChange={set("email")} type="email" placeholder="email@example.com" />
      <SelectField label="Membership Plan" value={form.planId} onChange={v => {
        const p = activePlans.find(pl => pl.id === v);
        setForm(f => ({ ...f, planId: v, totalFees: String(p?.price ?? f.totalFees) }));
      }} required options={activePlans.map(p => ({ value: p.id, label: `${p.name} — ₹${p.price}` }))} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Total Fees (₹)" value={form.totalFees} onChange={set("totalFees")} type="number" placeholder="1200" />
        <Field label="Amount Paid (₹)" value={form.amountPaid} onChange={set("amountPaid")} type="number" placeholder="0" />
      </div>
      {/* Live balance indicator */}
      {(form.totalFees || form.amountPaid) && (() => {
        const fees = parseFloat(form.totalFees) || 0;
        const paid = parseFloat(form.amountPaid) || 0;
        const balance = fees - paid;
        return (
          <div className={`flex items-center justify-between rounded-lg px-4 py-2.5 border text-xs font-body ${
            balance <= 0
              ? "bg-secondary/10 border-secondary/20"
              : "bg-amber-400/10 border-amber-400/20"
          }`}>
            <div className="flex gap-4 text-white/50">
              <span>Total: <span className="text-white font-medium">₹{fees.toLocaleString("en-IN")}</span></span>
              <span>Paid: <span className="text-secondary font-medium">₹{paid.toLocaleString("en-IN")}</span></span>
            </div>
            <span className={`font-semibold ${balance <= 0 ? "text-secondary" : "text-amber-400"}`}>
              {balance <= 0 ? "✓ Paid in full" : `Balance: ₹${balance.toLocaleString("en-IN")}`}
            </span>
          </div>
        );
      })()}
      <SelectField label="Payment Mode" value={form.paymentMode} onChange={set("paymentMode")}
        options={["Cash","UPI","Card","Bank Transfer","Other"].map(v => ({ value: v, label: v }))} />
      <SelectField label="Assign Trainer (optional)" value={form.trainerId} onChange={set("trainerId")}
        options={[{ value: "", label: "None" }, ...activeTrainers.map(t => ({ value: t.id, label: t.name }))]} />
      {err && <p className="text-xs text-red-400 font-body">{err}</p>}
      <button onClick={handleSubmit} disabled={loading}
        className="w-full py-2.5 rounded-lg bg-accent text-ink text-sm font-semibold font-body hover:bg-accent-glow transition-colors disabled:opacity-50">
        {loading ? "Adding…" : "Add Member"}
      </button>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Modal: Add Trainer                                                 */
/* ─────────────────────────────────────────────────────────────────── */
function AddTrainerModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (name: string) => void }) {
  const { addTrainer } = useTrainers();
  const [form, setForm] = useState({
    name: "", phone: "", email: "",
    role: "" as "Trainer" | "Head Trainer" | "Receptionist" | "Manager" | "",
    shift: "" as "Morning" | "Evening" | "Full Day" | "",
    specialization: "", salary: "", experience: "",
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = useCallback(() => {
    if (!form.name.trim()) { setErr("Name is required"); return; }
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone)) { setErr("Valid 10-digit phone required"); return; }
    if (!form.role) { setErr("Select a role"); return; }
    if (!form.shift) { setErr("Select a shift"); return; }
    setErr("");
    addTrainer({
      photo: null, name: form.name.trim(), phone: form.phone.trim(),
      email: form.email.trim(), role: form.role as "Trainer" | "Head Trainer" | "Receptionist" | "Manager",
      shift: form.shift as "Morning" | "Evening" | "Full Day",
      specialization: form.specialization.trim(), salary: parseFloat(form.salary) || 0,
      experience: parseFloat(form.experience) || 0, notes: "",
      status: "Active", accountStatus: "Approved",
    });
    onSuccess(form.name.trim());
  }, [form, addTrainer, onSuccess]);

  return (
    <Modal title="Add New Trainer" onClose={onClose}>
      <Field label="Full Name" value={form.name} onChange={set("name")} placeholder="e.g. Priya Nair" required />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" value={form.phone} onChange={set("phone")} type="tel" placeholder="10-digit" required />
        <Field label="Email" value={form.email} onChange={set("email")} type="email" placeholder="trainer@ironwill.in" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Role" value={form.role} onChange={set("role")} required
          options={["Trainer","Head Trainer","Receptionist","Manager"].map(v => ({ value: v, label: v }))} />
        <SelectField label="Shift" value={form.shift} onChange={set("shift")} required
          options={["Morning","Evening","Full Day"].map(v => ({ value: v, label: v }))} />
      </div>
      <Field label="Specialization" value={form.specialization} onChange={set("specialization")} placeholder="e.g. Strength Training, Yoga" />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Experience (yrs)" value={form.experience} onChange={set("experience")} type="number" placeholder="3" />
        <Field label="Salary (₹/mo)" value={form.salary} onChange={set("salary")} type="number" placeholder="18000" />
      </div>
      {err && <p className="text-xs text-red-400 font-body">{err}</p>}
      <button onClick={handleSubmit}
        className="w-full py-2.5 rounded-lg bg-secondary text-ink text-sm font-semibold font-body hover:bg-secondary-glow transition-colors">
        Add Trainer
      </button>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Modal: Create Plan                                                 */
/* ─────────────────────────────────────────────────────────────────── */
function CreatePlanModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (name: string) => void }) {
  const { addPlan } = usePlans();
  const [form, setForm] = useState({
    name: "", price: "", duration: "", unit: "month" as "day" | "month" | "months",
    badge: "🏅", description: "",
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = useCallback(() => {
    if (!form.name.trim()) { setErr("Plan name is required"); return; }
    if (!form.price || parseFloat(form.price) <= 0) { setErr("Valid price required"); return; }
    if (!form.duration || parseInt(form.duration) <= 0) { setErr("Valid duration required"); return; }
    setErr("");
    addPlan({
      name: form.name.trim(), badge: form.badge,
      price: parseFloat(form.price), duration: parseInt(form.duration),
      unit: form.unit, description: form.description.trim(),
      features: [], color: "from-accent/20 to-accent/5",
      recommended: false, active: true,
    });
    onSuccess(form.name.trim());
  }, [form, addPlan, onSuccess]);

  return (
    <Modal title="Create Membership Plan" onClose={onClose}>
      <div className="grid grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-white/50 mb-1.5">Badge</label>
          <input value={form.badge} onChange={e => set("badge")(e.target.value)} maxLength={2}
            className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-lg text-center focus:outline-none focus:border-accent/50" />
        </div>
        <div className="col-span-4">
          <Field label="Plan Name" value={form.name} onChange={set("name")} placeholder="e.g. Premium Monthly" required />
        </div>
      </div>
      <Field label="Description" value={form.description} onChange={set("description")} placeholder="Short tagline for this plan" />
      <Field label="Price (₹)" value={form.price} onChange={set("price")} type="number" placeholder="1200" required />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Duration" value={form.duration} onChange={set("duration")} type="number" placeholder="1" required />
        <SelectField label="Unit" value={form.unit} onChange={v => setForm(f => ({ ...f, unit: v as typeof f.unit }))}
          options={[{ value: "day", label: "Days" }, { value: "month", label: "Month" }, { value: "months", label: "Months" }]} />
      </div>
      {err && <p className="text-xs text-red-400 font-body">{err}</p>}
      <button onClick={handleSubmit}
        className="w-full py-2.5 rounded-lg bg-purple-500 text-white text-sm font-semibold font-body hover:bg-purple-400 transition-colors">
        Create Plan
      </button>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Modal: Record Payment                                              */
/* ─────────────────────────────────────────────────────────────────── */
function RecordPaymentModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (name: string) => void }) {
  const { members } = useMembers();
  const { plans } = usePlans();
  const { addPayment } = usePayments();

  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    memberId: "", memberName: "", membershipPlan: "",
    amount: "", paymentMode: "" as "Cash" | "UPI" | "Card" | "Bank Transfer" | "Other" | "",
    status: "Paid" as "Paid" | "Pending" | "Overdue",
    transactionRef: "", notes: "",
  });
  const [err, setErr] = useState("");

  const filtered = search.length >= 1
    ? members.filter(m => m.name.toLowerCase().includes(search.toLowerCase())).slice(0, 5)
    : [];

  const selectMember = (m: Member) => {
    const plan = plans.find(p => p.id === m.planId);
    setForm(f => ({
      ...f, memberId: m.id, memberName: m.name,
      membershipPlan: m.planType || plan?.name || "",
      amount: String(m.totalFees - m.amountPaid > 0 ? m.totalFees - m.amountPaid : m.totalFees),
    }));
    setSearch(m.name);
  };

  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = useCallback(() => {
    if (!form.memberId) { setErr("Select a member"); return; }
    if (!form.amount || parseFloat(form.amount) <= 0) { setErr("Valid amount required"); return; }
    if (!form.paymentMode) { setErr("Select payment mode"); return; }
    setErr("");
    addPayment({
      memberId: form.memberId, memberName: form.memberName,
      membershipPlan: form.membershipPlan, amount: parseFloat(form.amount),
      paymentDate: today(), paymentMode: form.paymentMode as "Cash" | "UPI" | "Card" | "Bank Transfer" | "Other",
      status: form.status, transactionRef: form.transactionRef.trim(), notes: form.notes.trim(),
    });
    onSuccess(form.memberName);
  }, [form, addPayment, onSuccess]);

  return (
    <Modal title="Record Payment" onClose={onClose}>
      {/* Member search */}
      <div className="relative">
        <label className="block text-xs font-medium text-white/50 mb-1.5">Member <span className="text-red-400">*</span></label>
        <input value={search} onChange={e => { setSearch(e.target.value); setForm(f => ({ ...f, memberId: "", memberName: "" })); }}
          placeholder="Search by name…"
          className="w-full bg-ink border border-line rounded-lg px-3 py-2 text-sm text-white placeholder-white/20 focus:outline-none focus:border-accent/50 transition-colors" />
        {filtered.length > 0 && !form.memberId && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-ink-raised border border-line rounded-lg overflow-hidden z-20 shadow-lg">
            {filtered.map(m => (
              <button key={m.id} onClick={() => selectMember(m)}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 transition-colors text-left">
                <Avatar name={m.name} size="sm" />
                <div>
                  <p className="text-sm text-white font-body">{m.name}</p>
                  <p className="text-xs text-white/40">{m.planType} · Balance: {fmt(m.totalFees - m.amountPaid)}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {form.memberId && (
        <div className="bg-accent/5 border border-accent/20 rounded-lg px-3 py-2 text-xs font-body text-accent">
          ✓ {form.memberName} — {form.membershipPlan}
        </div>
      )}

      <Field label="Amount (₹)" value={form.amount} onChange={set("amount")} type="number" placeholder="1200" required />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Payment Mode" value={form.paymentMode} onChange={set("paymentMode")} required
          options={["Cash","UPI","Card","Bank Transfer","Other"].map(v => ({ value: v, label: v }))} />
        <SelectField label="Status" value={form.status} onChange={set("status")}
          options={["Paid","Pending","Overdue"].map(v => ({ value: v, label: v }))} />
      </div>
      <Field label="Transaction Ref (optional)" value={form.transactionRef} onChange={set("transactionRef")} placeholder="UPI ref / receipt no." />

      {err && <p className="text-xs text-red-400 font-body">{err}</p>}
      <button onClick={handleSubmit}
        className="w-full py-2.5 rounded-lg bg-amber-500 text-ink text-sm font-semibold font-body hover:bg-amber-400 transition-colors">
        Record Payment
      </button>
    </Modal>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/*  Page                                                               */
/* ─────────────────────────────────────────────────────────────────── */
export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [modal, setModal] = useState<null | "member" | "trainer" | "plan" | "payment">(null);
  const [toast, setToast] = useState<string | null>(null);

  const { members } = useMembers();
  const { trainers } = useTrainers();
  const { payments, monthlyRevenue } = usePayments();
  const { todayRecords } = useAttendance();

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };
  const closeModal = () => setModal(null);

  const totalMembers  = members.length;
  const activeMembers = members.filter(m => m.status === "Active").length;
  const expiringSoon  = members.filter(m => { const d = daysUntil(m.dueDate); return d >= 0 && d <= 7; }).length;
  const totalTrainers = trainers.filter(s => s.role === "Trainer" || s.role === "Head Trainer").length;
  const monthlyRev    = monthlyRevenue;
  const duePayments   = payments.filter(p => p.status === "Pending" || p.status === "Overdue").length;

  const recentMembers   = [...members].sort((a, b) => b.joinDate.localeCompare(a.joinDate)).slice(0, 5);
  const recentPayments  = [...payments].sort((a, b) => b.paymentDate.localeCompare(a.paymentDate)).slice(0, 5);
  const expiringMems    = members.filter(m => { const d = daysUntil(m.dueDate); return d >= 0 && d <= 10; })
                                  .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const todayAttendance = todayRecords;

  const icons = {
    members:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
    active:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    expiring: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    trainers: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0112 0v2"/><path d="M14 14l2 2 4-4"/></svg>,
    revenue:  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>,
    due:      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* greeting */}
      <div>
        <h1 className="font-display text-2xl text-white tracking-wide">
          GOOD {new Date().getHours() < 12 ? "MORNING" : new Date().getHours() < 17 ? "AFTERNOON" : "EVENING"},{" "}
          <span className="text-accent">{user?.name.?toUpperCase()||"Admin"}</span>
        </h1>
        <p className="text-xs text-white/35 font-body mt-1">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard label="Total Members"  value={totalMembers}    sub="all time"            accent="cyan"   icon={icons.members} />
        <StatCard label="Active Members" value={activeMembers}   sub={`${totalMembers ? Math.round(activeMembers/totalMembers*100) : 0}% of total`} accent="green" icon={icons.active} />
        <StatCard label="Expiring Soon"  value={expiringSoon}    sub="within 7 days"       accent="amber"  icon={icons.expiring} />
        <StatCard label="Total Trainers" value={totalTrainers}   sub="on payroll"          accent="purple" icon={icons.trainers} />
        <StatCard label="Monthly Revenue"value={fmt(monthlyRev)} sub="collected this month" accent="green"  icon={icons.revenue} />
        <StatCard label="Due Payments"   value={duePayments}     sub="pending + overdue"   accent="red"    icon={icons.due} />
      </div>

      {/* quick actions */}
      <div>
        <p className="text-xs font-body font-semibold text-white/40 uppercase tracking-widest mb-3">Quick Actions</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickAction emoji="➕" label="Add Member"     onClick={() => setModal("member")}  accent="hover:border-accent/40 hover:bg-accent/5" />
          <QuickAction emoji="🏋️" label="Add Trainer"    onClick={() => setModal("trainer")} accent="hover:border-secondary/40 hover:bg-secondary/5" />
          <QuickAction emoji="📋" label="Create Plan"    onClick={() => setModal("plan")}    accent="hover:border-purple-400/40 hover:bg-purple-400/5" />
          <QuickAction emoji="💳" label="Record Payment" onClick={() => setModal("payment")} accent="hover:border-amber-400/40 hover:bg-amber-400/5" />
        </div>
      </div>

      {/* bottom 4 tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Members */}
        <div className="bg-card rounded-xl border border-line p-5">
          <SectionHead title="Recent Members" count={recentMembers.length} />
          {recentMembers.length === 0 ? (
            <p className="text-sm text-white/30 font-body py-6 text-center">No members yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentMembers.map((m: Member) => (
                <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                  <Avatar name={m.name} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-body font-medium text-white truncate">{m.name}</p>
                    <p className="text-xs text-white/35">{m.planType} · {fmtDate(m.joinDate)}</p>
                  </div>
                  <Badge label={m.status} />
                </div>
              ))}
            </div>
          )}
          <button onClick={() => navigate(ROUTES.ADMIN_MEMBERS)}
            className="mt-4 w-full text-xs text-accent hover:text-accent-glow font-body transition-colors py-1">
            View all members →
          </button>
        </div>

        {/* Recent Payments */}
        <div className="bg-card rounded-xl border border-line p-5">
          <SectionHead title="Recent Payments" count={recentPayments.length} />
          {recentPayments.length === 0 ? (
            <p className="text-sm text-white/30 font-body py-6 text-center">No payments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {recentPayments.map((p: Payment) => (
                <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                  <Avatar name={p.memberName} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-body font-medium text-white truncate">{p.memberName}</p>
                    <p className="text-xs text-white/35">{p.membershipPlan} · {fmtDate(p.paymentDate)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-white">{fmt(p.amount)}</p>
                    <Badge label={p.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => navigate(ROUTES.ADMIN_PAYMENTS)}
            className="mt-4 w-full text-xs text-accent hover:text-accent-glow font-body transition-colors py-1">
            View all payments →
          </button>
        </div>

        {/* Expiring Memberships */}
        <div className="bg-card rounded-xl border border-line p-5">
          <SectionHead title="Expiring Memberships" count={expiringMems.length} />
          {expiringMems.length === 0 ? (
            <p className="text-sm text-white/30 font-body py-6 text-center">No memberships expiring in the next 10 days.</p>
          ) : (
            <div className="space-y-2.5">
              {expiringMems.map((m: Member) => {
                const days = daysUntil(m.dueDate);
                return (
                  <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                    <Avatar name={m.name} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-body font-medium text-white truncate">{m.name}</p>
                      <p className="text-xs text-white/35">{m.planType} · expires {fmtDate(m.dueDate)}</p>
                    </div>
                    <span className={`text-xs font-semibold font-body px-2 py-1 rounded-lg border shrink-0 ${
                      days <= 3 ? "text-red-400 bg-red-400/10 border-red-400/20"
                               : "text-amber-400 bg-amber-400/10 border-amber-400/20"
                    }`}>
                      {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days}d`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <button onClick={() => navigate(ROUTES.ADMIN_MEMBERS)}
            className="mt-4 w-full text-xs text-accent hover:text-accent-glow font-body transition-colors py-1">
            View all members →
          </button>
        </div>

        {/* Today's Attendance */}
        <div className="bg-card rounded-xl border border-line p-5">
          <SectionHead title="Today's Attendance" count={todayAttendance.length} />
          {todayAttendance.length === 0 ? (
            <p className="text-sm text-white/30 font-body py-6 text-center">No check-ins recorded today.</p>
          ) : (
            <div className="space-y-2.5">
              {todayAttendance.map((a: AttendanceRecord) => (
                <div key={a.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                  <Avatar name={a.memberName} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-body font-medium text-white truncate">{a.memberName}</p>
                    <p className="text-xs text-white/35">
                      In {fmtTime(a.checkIn)}{a.checkOut ? ` · Out ${fmtTime(a.checkOut)}` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {a.duration ? (
                      <span className="text-xs font-medium text-white/50">{a.duration}m</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-secondary">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                        Active
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => navigate(ROUTES.ADMIN_ATTENDANCE)}
            className="mt-4 w-full text-xs text-accent hover:text-accent-glow font-body transition-colors py-1">
            View full attendance →
          </button>
        </div>
      </div>

      {/* Modals */}
      {modal === "member" && (
        <AddMemberModal onClose={closeModal} onSuccess={name => { closeModal(); showToast(`${name} added as member ✓`); }} />
      )}
      {modal === "trainer" && (
        <AddTrainerModal onClose={closeModal} onSuccess={name => { closeModal(); showToast(`${name} added as trainer ✓`); }} />
      )}
      {modal === "plan" && (
        <CreatePlanModal onClose={closeModal} onSuccess={name => { closeModal(); showToast(`"${name}" plan created ✓`); }} />
      )}
      {modal === "payment" && (
        <RecordPaymentModal onClose={closeModal} onSuccess={name => { closeModal(); showToast(`Payment recorded for ${name} ✓`); }} />
      )}

      {/* Toast */}
      {toast && <Toast msg={toast} />}
    </div>
  );
}
