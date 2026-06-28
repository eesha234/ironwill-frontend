import React from "react";
import {
  User, Phone, Mail, MapPin, Calendar, Shield, Activity,
  CreditCard, UserCheck, Dumbbell, FileText, Edit, RefreshCw,
  Plus, Trash2, ChevronRight, AlertCircle,
  Fingerprint, Smartphone, HeartPulse,
} from "lucide-react";
import type { Member } from "@apptypes/index";
import { usePlans } from "@context/PlansContext";
import { useTrainers } from "@context/TrainersContext";
import { useMembers } from "@context/MembersContext";
import { usePayments } from "@context/PaymentsContext";
import { useAttendance } from "@context/AttendanceContext";
import { useState } from "react";
import type { NewMemberInput } from "@apptypes/index";
import ConfirmDialog from "@components/common/ConfirmDialog";
import Modal from "@components/common/Modal";
import MemberForm from "./MemberForm";

interface MemberProfileProps {
  member: Member;
  onClose: () => void;
}

const STATUS_STYLE: Record<Member["status"], string> = {
  Active: "bg-secondary/10 text-secondary border-secondary/30",
  Trial: "bg-accent/10 text-accent border-accent/30",
  Expired: "bg-red-500/10 text-red-400 border-red-500/30",
  Suspended: "bg-white/5 text-white/50 border-line",
};

function InfoRow({ icon: Icon, label, value }: { icon: typeof User; label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <Icon size={14} className="mt-0.5 shrink-0 text-white/30" />
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-white/35">{label}</p>
        <p className="text-sm text-white/80 break-words">{value}</p>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: typeof User; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line/50 bg-white/[0.02] p-5">
      <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-widest text-white/35 font-semibold">
        <Icon size={13} />
        {title}
      </div>
      {children}
    </div>
  );
}

export default function MemberProfile({ member, onClose }: MemberProfileProps) {
  const { plans } = usePlans();
  const { trainers } = useTrainers();
  const { updateMember, deleteMember } = useMembers();
  const { payments, addPayment } = usePayments();
  const { records } = useAttendance();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renewOpen, setRenewOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [currentMember, setCurrentMember] = useState(member);

  const plan = plans.find((p) => p.id === currentMember.planId);
  const trainer = trainers.find((t) => t.id === currentMember.trainerId);

  const memberPayments = payments
    .filter((p) => p.memberId === currentMember.id)
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
  const memberAttendance = records
    .filter((r) => r.memberId === currentMember.id)
    .sort((a, b) => b.checkIn.localeCompare(a.checkIn));

  const balance = currentMember.totalFees - currentMember.amountPaid;
  const daysLeft = currentMember.membershipEnd
    ? Math.ceil((new Date(currentMember.membershipEnd).getTime() - Date.now()) / 86400000)
    : null;

  const handleUpdate = (input: NewMemberInput) => {
    updateMember(currentMember.id, input);
    setCurrentMember({ ...currentMember, ...input });
    setEditOpen(false);
  };

  const handleRenew = () => {
    if (!plan) return;
    const start = new Date();
    const end = new Date(start);
    if (plan.unit === "day") end.setDate(end.getDate() + plan.duration);
    else end.setMonth(end.getMonth() + plan.duration);
    const updated: NewMemberInput = {
      ...currentMember,
      membershipStart: start.toISOString().split("T")[0],
      membershipEnd: end.toISOString().split("T")[0],
      dueDate: end.toISOString().split("T")[0],
      status: "Active",
    };
    updateMember(currentMember.id, updated);
    setCurrentMember({ ...currentMember, ...updated });
    setRenewOpen(false);
  };

  const [payAmount, setPayAmount] = useState(0);
  const [payMode, setPayMode] = useState<Member["paymentMode"]>("");
  const [payRef, setPayRef] = useState("");
  const [payNotes, setPayNotes] = useState("");

  const handleRecordPayment = () => {
    if (payAmount <= 0) return;
    addPayment({
      memberId: currentMember.id,
      memberName: currentMember.name,
      membershipPlan: plan?.name || currentMember.planType || "—",
      amount: payAmount,
      paymentDate: new Date().toISOString().split("T")[0],
      paymentMode: payMode || null,
      transactionRef: payRef,
      status: "Paid",
      notes: payNotes,
    });
    // reflect updated amountPaid locally (PaymentsContext already updates the member record)
    setCurrentMember((prev) => ({ ...prev, amountPaid: prev.amountPaid + payAmount, paymentMode: payMode || prev.paymentMode }));
    setPayAmount(0);
    setPayRef("");
    setPayNotes("");
    setPaymentOpen(false);
  };

  const gender = currentMember.gender === "M" ? "Male" : currentMember.gender === "F" ? "Female" : "Other";

  return (
    <div className="flex flex-col gap-5">
      {/* ── Hero ─────────────────────────────────────────── */}
      <div className="flex items-start gap-4 rounded-xl border border-line/50 bg-white/[0.02] p-5">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-accent/40 bg-white/5">
          {currentMember.photo ? (
            <img src={currentMember.photo} alt={currentMember.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/30">
              <User size={28} />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl tracking-wide text-white">{currentMember.name}</h2>
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[currentMember.status]}`}>
              {currentMember.status}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-white/45">{gender} · Member since {currentMember.joinDate}</p>
          {daysLeft !== null && (
            <p className={`mt-1 text-xs font-medium ${daysLeft < 0 ? "text-red-400" : daysLeft <= 7 ? "text-amber-400" : "text-secondary"}`}>
              {daysLeft < 0 ? `Expired ${Math.abs(daysLeft)} days ago` : daysLeft === 0 ? "Expires today" : `${daysLeft} days remaining`}
            </p>
          )}
        </div>
      </div>

      {/* ── Quick Stats ───────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Fees", value: `₹${currentMember.totalFees.toLocaleString("en-IN")}`, color: "text-white" },
          { label: "Paid", value: `₹${currentMember.amountPaid.toLocaleString("en-IN")}`, color: "text-secondary" },
          { label: "Balance", value: `₹${balance.toLocaleString("en-IN")}`, color: balance > 0 ? "text-red-400" : "text-secondary" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line/50 bg-white/[0.02] p-3 text-center">
            <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-[10px] uppercase tracking-wide text-white/35">{s.label}</p>
          </div>
        ))}
      </div>

      {/* ── Action Buttons ────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button onClick={() => setEditOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent/20">
          <Edit size={14} /> Edit
        </button>
        <button onClick={() => setRenewOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg border border-secondary/30 bg-secondary/10 px-3 py-2.5 text-sm font-medium text-secondary transition-colors hover:bg-secondary/20">
          <RefreshCw size={14} /> Renew
        </button>
        <button onClick={() => setPaymentOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white">
          <Plus size={14} /> Payment
        </button>
        <button onClick={() => setDeleteOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20">
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {/* ── Personal Info ─────────────────────────────────── */}
      <Section title="Personal Information" icon={User}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoRow icon={Phone} label="Mobile" value={currentMember.phone} />
          {currentMember.altPhone && <InfoRow icon={Phone} label="Alternate Mobile" value={currentMember.altPhone} />}
          <InfoRow icon={Mail} label="Email" value={currentMember.email} />
          <InfoRow icon={Calendar} label="Date of Birth" value={currentMember.dateOfBirth} />
          <InfoRow icon={User} label="Gender" value={gender} />
          {currentMember.address && <InfoRow icon={MapPin} label="Address" value={currentMember.address} />}
          {currentMember.emergencyContact && <InfoRow icon={AlertCircle} label="Emergency Contact" value={currentMember.emergencyContact} />}
        </div>
      </Section>

      {/* ── Membership ────────────────────────────────────── */}
      <Section title="Membership Details" icon={Shield}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {plan ? (
            <div className="sm:col-span-2 flex items-center gap-3 rounded-lg border border-line/50 bg-white/5 px-4 py-3">
              <span className="text-xl">{plan.badge}</span>
              <div>
                <p className="font-semibold text-white">{plan.name}</p>
                <p className="text-xs text-white/45">{plan.description}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-sm font-bold text-accent">₹{plan.price.toLocaleString("en-IN")}</p>
                <p className="text-xs text-white/40">{plan.duration} {plan.unit}</p>
              </div>
            </div>
          ) : (
            <div className="sm:col-span-2 text-sm text-white/35 italic">No plan assigned</div>
          )}
          <InfoRow icon={Calendar} label="Membership Start" value={currentMember.membershipStart} />
          <InfoRow icon={Calendar} label="Membership End" value={currentMember.membershipEnd} />
          <InfoRow icon={Calendar} label="Joined" value={currentMember.joinDate} />
        </div>
      </Section>

      {/* ── Trainer ───────────────────────────────────────── */}
      <Section title="Assigned Trainer" icon={UserCheck}>
        {trainer ? (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line bg-white/5">
              {trainer.photo ? (
                <img src={trainer.photo} alt={trainer.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/30">
                  <User size={16} />
                </div>
              )}
            </div>
            <div>
              <p className="font-medium text-white">{trainer.name}</p>
              <p className="text-xs text-white/40">{trainer.role} · {trainer.shift} · {trainer.specialization}</p>
            </div>
            <ChevronRight size={16} className="ml-auto text-white/20" />
          </div>
        ) : (
          <p className="text-sm text-white/35 italic">No trainer assigned</p>
        )}
        {currentMember.personalTrainingEnrolled && (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-accent/20 bg-accent/10 px-3 py-2">
            <Dumbbell size={13} className="text-accent" />
            <span className="text-xs font-medium text-accent">Personal Training Enrolled</span>
          </div>
        )}
      </Section>

      {/* ── Payment Summary ───────────────────────────────── */}
      <Section title="Payment Summary" icon={CreditCard}>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Total Fees</span>
            <span className="font-medium text-white">₹{currentMember.totalFees.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Amount Paid</span>
            <span className="font-medium text-secondary">₹{currentMember.amountPaid.toLocaleString("en-IN")}</span>
          </div>
          <div className="my-2 border-t border-line/50" />
          <div className="flex justify-between text-sm">
            <span className="font-medium text-white/70">Balance Due</span>
            <span className={`font-bold ${balance > 0 ? "text-red-400" : "text-secondary"}`}>
              {balance > 0 ? `₹${balance.toLocaleString("en-IN")}` : "Fully Paid ✓"}
            </span>
          </div>
          {currentMember.paymentMode && (
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Payment Mode</span>
              <span className="text-white/70">{currentMember.paymentMode}</span>
            </div>
          )}
        </div>
      </Section>

      {/* ── Payment History ───────────────────────────────── */}
      <Section title="Payment History" icon={CreditCard}>
        {memberPayments.length === 0 ? (
          <p className="text-sm text-white/35 italic">No payments recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {memberPayments.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-line/40 bg-white/[0.02] px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">₹{p.amount.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-white/40">{p.paymentDate}{p.paymentMode ? ` · ${p.paymentMode}` : ""}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  p.status === "Paid" ? "bg-secondary/10 text-secondary border-secondary/30"
                  : p.status === "Pending" ? "bg-amber-400/10 text-amber-400 border-amber-400/30"
                  : "bg-red-500/10 text-red-400 border-red-500/30"
                }`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ── Attendance History ────────────────────────────── */}
      <Section title="Attendance History" icon={Activity}>
        {memberAttendance.length === 0 ? (
          <>
            <div className="flex items-center gap-3 rounded-lg border border-line/40 bg-white/[0.02] px-4 py-5 text-center">
              <Activity size={24} className="text-white/20 mx-auto" />
            </div>
            <p className="mt-2 text-center text-xs text-white/30 italic">No attendance recorded yet</p>
          </>
        ) : (
          <div className="space-y-2">
            {memberAttendance.slice(0, 10).map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-line/40 bg-white/[0.02] px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">{r.date}</p>
                  <p className="text-xs text-white/40">
                    In {new Date(r.checkIn).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    {r.checkOut ? ` · Out ${new Date(r.checkOut).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}` : " · still in"}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  r.status === "Present" ? "bg-secondary/10 text-secondary border-secondary/30"
                  : r.status === "Late" ? "bg-amber-400/10 text-amber-400 border-amber-400/30"
                  : "bg-red-500/10 text-red-400 border-red-500/30"
                }`}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* ── Additional ────────────────────────────────────── */}
      <Section title="Additional Details" icon={FileText}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {currentMember.medicalNotes && (
            <div className="sm:col-span-2">
              <InfoRow icon={HeartPulse} label="Medical Notes" value={currentMember.medicalNotes} />
            </div>
          )}
          {currentMember.biometricId && <InfoRow icon={Fingerprint} label="Biometric ID" value={currentMember.biometricId} />}
          {currentMember.deviceUserId && <InfoRow icon={Smartphone} label="Device User ID" value={currentMember.deviceUserId} />}
          {currentMember.notes && (
            <div className="sm:col-span-2">
              <InfoRow icon={FileText} label="Notes" value={currentMember.notes} />
            </div>
          )}
          {!currentMember.medicalNotes && !currentMember.biometricId && !currentMember.deviceUserId && !currentMember.notes && (
            <p className="sm:col-span-2 text-sm text-white/35 italic">No additional details</p>
          )}
        </div>
      </Section>

      {/* ── Edit Modal ───────────────────────────────────── */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Member" maxWidth="max-w-3xl">
        <MemberForm initial={currentMember} onSubmit={handleUpdate} onCancel={() => setEditOpen(false)} />
      </Modal>

      {/* ── Renew Confirm ─────────────────────────────────── */}
      <ConfirmDialog
        open={renewOpen}
        title="Renew Membership"
        message={plan
          ? `Renew ${currentMember.name}'s "${plan.name}" membership starting today for ${plan.duration} ${plan.unit}?`
          : "No plan assigned. Please assign a plan before renewing."}
        confirmLabel="Renew"
        onConfirm={plan ? handleRenew : () => setRenewOpen(false)}
        onClose={() => setRenewOpen(false)}
      />

      {/* ── Record Payment Modal ──────────────────────────── */}
      <Modal open={paymentOpen} onClose={() => setPaymentOpen(false)} title="Record Payment">
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-white/40 mb-1">Current Balance</p>
            <p className={`text-2xl font-bold ${balance > 0 ? "text-red-400" : "text-secondary"}`}>
              ₹{balance.toLocaleString("en-IN")}
            </p>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">Amount (₹)</label>
            <input type="number" min={0} value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-accent/50" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">Payment Mode</label>
            <select value={payMode} onChange={(e) => setPayMode(e.target.value as Member["paymentMode"])}
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-white outline-none focus:border-accent/50">
              <option value="" className="bg-ink">— Select —</option>
              <option value="Cash" className="bg-ink">Cash</option>
              <option value="UPI" className="bg-ink">UPI</option>
              <option value="Card" className="bg-ink">Card</option>
              <option value="Bank Transfer" className="bg-ink">Bank Transfer</option>
              <option value="Other" className="bg-ink">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">Transaction Ref (optional)</label>
            <input type="text" value={payRef} onChange={(e) => setPayRef(e.target.value)}
              className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-accent/50" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">Notes (optional)</label>
            <input type="text" value={payNotes} onChange={(e) => setPayNotes(e.target.value)}
              className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-accent/50" />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setPaymentOpen(false)}
              className="flex-1 rounded-lg border border-line py-2.5 text-sm font-medium text-white/70 hover:bg-white/5">
              Cancel
            </button>
            <button onClick={handleRecordPayment}
              className="flex-1 rounded-lg bg-accent py-2.5 text-sm font-semibold text-ink hover:bg-accent-glow">
              Record ₹{payAmount.toLocaleString("en-IN")}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirm ────────────────────────────────── */}
      <ConfirmDialog
        open={deleteOpen}
        title="Delete / Deactivate Member"
        message={`Permanently delete "${currentMember.name}"? This cannot be undone.`}
        confirmLabel="Delete Member"
        onConfirm={() => {
          deleteMember(currentMember.id);
          setDeleteOpen(false);
          onClose();
        }}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
