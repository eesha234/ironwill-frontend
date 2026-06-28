import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Camera, X } from "lucide-react";
import type { NewStaffInput, StaffMember, StaffRole } from "@apptypes/index";

interface TrainerFormProps {
  initial?: StaffMember | null;
  onSubmit: (input: NewStaffInput) => void;
  onCancel: () => void;
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2MB
const ROLE_OPTIONS: StaffRole[] = ["Head Trainer", "Trainer", "Manager", "Receptionist"];

export default function TrainerForm({ initial, onSubmit, onCancel }: TrainerFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<string | null>(initial?.photo ?? null);
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [role, setRole] = useState<StaffRole>(initial?.role ?? "Trainer");
  const [shift, setShift] = useState<StaffMember["shift"]>(initial?.shift ?? "Morning");
  const [experience, setExperience] = useState(initial?.experience ?? 0);
  const [specialization, setSpecialization] = useState(initial?.specialization ?? "");
  const [salary, setSalary] = useState(initial?.salary ?? 0);
  const [status, setStatus] = useState<StaffMember["status"]>(initial?.status ?? "Active");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError("Image is too large. Please choose a file under 2MB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Full name is required.");
      return;
    }
    if (!phone.trim()) {
      setError("Mobile number is required.");
      return;
    }

    onSubmit({
      photo,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      role,
      shift,
      experience: Number(experience),
      specialization: specialization.trim(),
      salary: Number(salary),
      status,
      notes: notes.trim(),
      accountStatus: initial?.accountStatus ?? "Approved",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Photo upload */}
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-line bg-white/5">
          {photo ? (
            <img src={photo} alt="Trainer" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/30">
              <Camera size={24} />
            </div>
          )}
          {photo && (
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink border border-line text-white/70 hover:text-white"
              title="Remove photo"
            >
              <X size={12} />
            </button>
          )}
        </div>
        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-line px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            {photo ? "Change Photo" : "Upload Photo"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <p className="mt-1 text-[11px] text-white/35">JPG/PNG, up to 2MB</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Full Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya Nair"
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Mobile Number
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9876543210"
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@ironwill.in"
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRole)}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r} className="bg-ink-raised">
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Experience (yrs)
          </label>
          <input
            type="number"
            min={0}
            value={experience}
            onChange={(e) => setExperience(Number(e.target.value))}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Shift
          </label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value as StaffMember["shift"])}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          >
            <option value="Morning" className="bg-ink-raised">Morning</option>
            <option value="Evening" className="bg-ink-raised">Evening</option>
            <option value="Full Day" className="bg-ink-raised">Full Day</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Salary (₹)
          </label>
          <input
            type="number"
            min={0}
            value={salary}
            onChange={(e) => setSalary(Number(e.target.value))}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StaffMember["status"])}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          >
            <option value="Active" className="bg-ink-raised">Active</option>
            <option value="Inactive" className="bg-ink-raised">Inactive</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
          Specialization
        </label>
        <input
          value={specialization}
          onChange={(e) => setSpecialization(e.target.value)}
          placeholder="e.g. Strength Training, Yoga"
          className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
          Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Any additional notes about this trainer"
          className="w-full resize-none rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
        />
      </div>

      <div className="mt-2 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg border border-line py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-accent py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent-glow"
        >
          {initial ? "Save Changes" : "Add Trainer"}
        </button>
      </div>
    </form>
  );
}
