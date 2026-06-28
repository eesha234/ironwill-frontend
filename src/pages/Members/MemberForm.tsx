import { useRef, useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Camera, X, AlertCircle, Info } from "lucide-react";
import type { Member, NewMemberInput } from "@apptypes/index";
import { usePlans } from "@context/PlansContext";
import { useTrainers } from "@context/TrainersContext";

interface MemberFormProps {
  initial?: Member | null;
  onSubmit: (input: NewMemberInput) => void;
  onCancel: () => void;
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const FIELD = "w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50";
const SELECT = "w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50";
const LABEL = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50";
const SECTION = "rounded-xl border border-line/50 bg-white/[0.02] p-5";
const SECTION_TITLE = "mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-white/40";

export default function MemberForm({ initial, onSubmit, onCancel }: MemberFormProps) {
  const { plans } = usePlans();
  const { trainers } = useTrainers();

  const activePlans = plans.filter((p) => p.active || p.id === initial?.planId);
  const activeTrainers = trainers.filter(
    (t) => t.status === "Active" || t.id === initial?.trainerId
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Personal
  const [photo, setPhoto] = useState<string | null>(initial?.photo ?? null);
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [altPhone, setAltPhone] = useState(initial?.altPhone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(initial?.dateOfBirth ?? "");
  const [gender, setGender] = useState<Member["gender"]>(initial?.gender ?? "M");
  const [emergencyContact, setEmergencyContact] = useState(initial?.emergencyContact ?? "");

  // Membership
  const today = new Date().toISOString().split("T")[0];
  const [planId, setPlanId] = useState<string>(initial?.planId ?? "");
  const [trainerId, setTrainerId] = useState<string>(initial?.trainerId ?? "");
  const [membershipStart, setMembershipStart] = useState(initial?.membershipStart ?? today);
  const [membershipEnd, setMembershipEnd] = useState(initial?.membershipEnd ?? "");
  const [status, setStatus] = useState<Member["status"]>(initial?.status ?? "Active");

  // Payment
  const [totalFees, setTotalFees] = useState(initial?.totalFees ?? 0);
  const [amountPaid, setAmountPaid] = useState(initial?.amountPaid ?? 0);
  const [paymentMode, setPaymentMode] = useState<Member["paymentMode"]>(initial?.paymentMode ?? "");

  // Additional
  const [personalTrainingEnrolled, setPersonalTrainingEnrolled] = useState(
    initial?.personalTrainingEnrolled ?? false
  );
  const [medicalNotes, setMedicalNotes] = useState(initial?.medicalNotes ?? "");
  const [biometricId, setBiometricId] = useState(initial?.biometricId ?? "");
  const [deviceUserId, setDeviceUserId] = useState(initial?.deviceUserId ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  const [error, setError] = useState("");

  // Auto-populate totalFees when plan changes
  useEffect(() => {
    if (!initial) {
      const plan = plans.find((p) => p.id === planId);
      if (plan) {
        setTotalFees(plan.price);
        // auto-set membership end from start
        if (membershipStart && plan.duration) {
          const start = new Date(membershipStart);
          if (plan.unit === "day") start.setDate(start.getDate() + plan.duration);
          else start.setMonth(start.getMonth() + plan.duration);
          setMembershipEnd(start.toISOString().split("T")[0]);
        }
      }
    }
  }, [planId]); // eslint-disable-line

  // Auto-recalculate end when start changes
  useEffect(() => {
    const plan = plans.find((p) => p.id === planId);
    if (plan && membershipStart) {
      const start = new Date(membershipStart);
      if (plan.unit === "day") start.setDate(start.getDate() + plan.duration);
      else start.setMonth(start.getMonth() + plan.duration);
      setMembershipEnd(start.toISOString().split("T")[0]);
    }
  }, [membershipStart]); // eslint-disable-line

  const balance = totalFees - amountPaid;

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Please select a valid image file."); return; }
    if (file.size > MAX_PHOTO_BYTES) { setError("Image too large. Please choose a file under 2MB."); return; }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Full name is required."); return; }
    if (!phone.trim()) { setError("Mobile number is required."); return; }

    const selectedPlan = plans.find((p) => p.id === planId);
    const selectedTrainer = trainers.find((t) => t.id === trainerId);

    onSubmit({
      photo,
      name: name.trim(),
      phone: phone.trim(),
      altPhone: altPhone.trim(),
      email: email.trim(),
      address: address.trim(),
      dateOfBirth,
      gender,
      emergencyContact: emergencyContact.trim(),
      planId: selectedPlan?.id ?? null,
      planType: selectedPlan?.name ?? "",
      trainerId: selectedTrainer?.id ?? null,
      trainerName: selectedTrainer?.name ?? "",
      membershipStart,
      membershipEnd,
      totalFees: Number(totalFees),
      amountPaid: Number(amountPaid),
      paymentMode,
      personalTrainingEnrolled,
      medicalNotes: medicalNotes.trim(),
      biometricId: biometricId.trim(),
      deviceUserId: deviceUserId.trim(),
      notes: notes.trim(),
      status,
      accountStatus: initial?.accountStatus ?? "Approved",
      // legacy
      age: initial?.age ?? 0,
      weight: initial?.weight ?? 0,
      height: initial?.height ?? 0,
      goal: initial?.goal ?? "",
      trainer: selectedTrainer?.name ?? "",
      paidAmount: Number(amountPaid),
      dueDate: membershipEnd,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          <AlertCircle size={14} /> {error}
        </div>
      )}

      {/* ── Photo ─────────────────────────────────────────── */}
      <div className={SECTION}>
        <p className={SECTION_TITLE}><Camera size={14} /> Profile Photo</p>
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-line bg-white/5">
            {photo ? (
              <img src={photo} alt="Member" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/30">
                <Camera size={24} />
              </div>
            )}
            {photo && (
              <button type="button" onClick={() => setPhoto(null)}
                className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink border border-line text-white/70 hover:text-white"
                title="Remove photo">
                <X size={12} />
              </button>
            )}
          </div>
          <div>
            <button type="button" onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-line px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white">
              {photo ? "Change Photo" : "Upload Photo"}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            <p className="mt-1 text-[11px] text-white/35">JPG/PNG, up to 2MB</p>
          </div>
        </div>
      </div>

      {/* ── Personal Information ───────────────────────────── */}
      <div className={SECTION}>
        <p className={SECTION_TITLE}><Info size={14} /> Personal Information</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={LABEL}>Full Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Arjun Sharma" className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Mobile Number *</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210" className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Alternate Mobile Number</label>
            <input value={altPhone} onChange={(e) => setAltPhone(e.target.value)}
              placeholder="Optional" className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com" className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Date of Birth</label>
            <input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)}
              className={FIELD + " [color-scheme:dark]"} />
          </div>
          <div>
            <label className={LABEL}>Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value as Member["gender"])} className={SELECT}>
              <option value="M" className="bg-ink">Male</option>
              <option value="F" className="bg-ink">Female</option>
              <option value="O" className="bg-ink">Other</option>
            </select>
          </div>
          <div>
            <label className={LABEL}>Emergency Contact</label>
            <input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Name – Phone" className={FIELD} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Address</label>
            <textarea value={address} onChange={(e) => setAddress(e.target.value)}
              placeholder="Full address..." rows={2}
              className={FIELD + " resize-none"} />
          </div>
        </div>
      </div>

      {/* ── Membership Details ─────────────────────────────── */}
      <div className={SECTION}>
        <p className={SECTION_TITLE}>🏷 Membership Details</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Membership Plan</label>
            {activePlans.length === 0 ? (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-300">
                No active plans — create a plan first in the Plans module.
              </div>
            ) : (
              <select value={planId} onChange={(e) => setPlanId(e.target.value)} className={SELECT}>
                <option value="" className="bg-ink">— No plan —</option>
                {activePlans.map((p) => (
                  <option key={p.id} value={p.id} className="bg-ink">
                    {p.badge} {p.name} — ₹{p.price.toLocaleString("en-IN")} / {p.duration} {p.unit}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className={LABEL}>Assigned Trainer</label>
            {activeTrainers.length === 0 ? (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-300">
                No active trainers — add a trainer first.
              </div>
            ) : (
              <select value={trainerId} onChange={(e) => setTrainerId(e.target.value)} className={SELECT}>
                <option value="" className="bg-ink">— No trainer —</option>
                {activeTrainers.map((t) => (
                  <option key={t.id} value={t.id} className="bg-ink">
                    {t.name} ({t.role})
                  </option>
                ))}
              </select>
            )}
          </div>
          <div>
            <label className={LABEL}>Membership Start Date</label>
            <input type="date" value={membershipStart} onChange={(e) => setMembershipStart(e.target.value)}
              className={FIELD + " [color-scheme:dark]"} />
          </div>
          <div>
            <label className={LABEL}>Membership End Date</label>
            <input type="date" value={membershipEnd} onChange={(e) => setMembershipEnd(e.target.value)}
              className={FIELD + " [color-scheme:dark]"} />
          </div>
          <div>
            <label className={LABEL}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as Member["status"])} className={SELECT}>
              <option value="Active" className="bg-ink">Active</option>
              <option value="Trial" className="bg-ink">Trial</option>
              <option value="Expired" className="bg-ink">Expired</option>
              <option value="Suspended" className="bg-ink">Suspended</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Payment Details ────────────────────────────────── */}
      <div className={SECTION}>
        <p className={SECTION_TITLE}>💳 Payment Details</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className={LABEL}>Total Fees (₹)</label>
            <input type="number" min={0} value={totalFees} onChange={(e) => setTotalFees(Number(e.target.value))}
              className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Amount Paid (₹)</label>
            <input type="number" min={0} value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))}
              className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Balance (Auto)</label>
            <div className={`flex items-center rounded-lg border px-3 py-2.5 text-sm font-semibold ${balance > 0 ? "border-red-500/30 bg-red-500/10 text-red-300" : "border-secondary/30 bg-secondary/10 text-secondary"}`}>
              ₹{balance.toLocaleString("en-IN")}
              {balance > 0 && <span className="ml-auto text-xs font-normal opacity-70">Due</span>}
              {balance <= 0 && <span className="ml-auto text-xs font-normal opacity-70">Paid</span>}
            </div>
          </div>
          <div className="sm:col-span-3">
            <label className={LABEL}>Payment Mode</label>
            <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as Member["paymentMode"])} className={SELECT}>
              <option value="" className="bg-ink">— Select —</option>
              <option value="Cash" className="bg-ink">Cash</option>
              <option value="UPI" className="bg-ink">UPI</option>
              <option value="Card" className="bg-ink">Card</option>
              <option value="Bank Transfer" className="bg-ink">Bank Transfer</option>
              <option value="Other" className="bg-ink">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Additional Details ─────────────────────────────── */}
      <div className={SECTION}>
        <p className={SECTION_TITLE}>📋 Additional Details</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 flex items-center justify-between rounded-lg border border-line bg-white/5 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-white">Personal Training Enrolled</p>
              <p className="text-xs text-white/40">Member has a personal training package</p>
            </div>
            <button type="button" onClick={() => setPersonalTrainingEnrolled(!personalTrainingEnrolled)}
              className={`relative h-6 w-11 rounded-full transition-colors ${personalTrainingEnrolled ? "bg-accent" : "bg-white/10"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${personalTrainingEnrolled ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Medical Notes</label>
            <textarea value={medicalNotes} onChange={(e) => setMedicalNotes(e.target.value)}
              placeholder="Any health conditions, injuries, restrictions..." rows={2}
              className={FIELD + " resize-none"} />
          </div>
          <div>
            <label className={LABEL}>Biometric ID <span className="text-white/30 normal-case">(Placeholder)</span></label>
            <input value={biometricId} onChange={(e) => setBiometricId(e.target.value)}
              placeholder="e.g. BIO-001" className={FIELD} />
          </div>
          <div>
            <label className={LABEL}>Device User ID <span className="text-white/30 normal-case">(Placeholder)</span></label>
            <input value={deviceUserId} onChange={(e) => setDeviceUserId(e.target.value)}
              placeholder="e.g. DEV-001" className={FIELD} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Internal admin notes..." rows={2}
              className={FIELD + " resize-none"} />
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel}
          className="flex-1 rounded-lg border border-line py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white">
          Cancel
        </button>
        <button type="submit"
          className="flex-1 rounded-lg bg-accent py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent-glow">
          {initial ? "Save Changes" : "Add Member"}
        </button>
      </div>
    </form>
  );
}
