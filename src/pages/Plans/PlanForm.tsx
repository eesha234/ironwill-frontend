import { useState } from "react";
import type { FormEvent } from "react";
import type { MembershipPlan, NewPlanInput } from "@apptypes/index";

interface PlanFormProps {
  initial?: MembershipPlan | null;
  onSubmit: (input: NewPlanInput) => void;
  onCancel: () => void;
}

const BADGE_OPTIONS = ["🥉", "🥈", "🥇", "👑", "💪", "🔥"];
const COLOR_OPTIONS = [
  { label: "Silver", value: "#B3B3B3" },
  { label: "Accent Cyan", value: "#00D4FF" },
  { label: "Secondary Green", value: "#00C16A" },
  { label: "Gold", value: "#FFD700" },
];

export default function PlanForm({ initial, onSubmit, onCancel }: PlanFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [badge, setBadge] = useState(initial?.badge ?? BADGE_OPTIONS[0]);
  const [duration, setDuration] = useState(initial?.duration ?? 1);
  const [unit, setUnit] = useState<MembershipPlan["unit"]>(initial?.unit ?? "month");
  const [price, setPrice] = useState(initial?.price ?? 0);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [featuresText, setFeaturesText] = useState((initial?.features ?? []).join("\n"));
  const [color, setColor] = useState(initial?.color ?? COLOR_OPTIONS[1].value);
  const [recommended, setRecommended] = useState(initial?.recommended ?? false);
  const [active, setActive] = useState(initial?.active ?? true);
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Plan name is required.");
      return;
    }
    if (duration <= 0) {
      setError("Duration must be greater than 0.");
      return;
    }
    if (price < 0) {
      setError("Price cannot be negative.");
      return;
    }

    const features = featuresText
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean);

    onSubmit({
      name: name.trim(),
      badge,
      duration: Number(duration),
      unit,
      price: Number(price),
      description: description.trim(),
      features,
      color,
      recommended,
      active,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Plan Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alpha Plan"
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Badge
          </label>
          <select
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-base text-white outline-none transition-colors focus:border-accent/50 sm:w-20"
          >
            {BADGE_OPTIONS.map((b) => (
              <option key={b} value={b} className="bg-ink-raised">
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Duration
          </label>
          <input
            type="number"
            min={1}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Unit
          </label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as MembershipPlan["unit"])}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          >
            <option value="day" className="bg-ink-raised">Day(s)</option>
            <option value="month" className="bg-ink-raised">Month</option>
            <option value="months" className="bg-ink-raised">Months</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
            Price (₹)
          </label>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-accent/50"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Short tagline shown on the plan card"
          className="w-full resize-none rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
          Features <span className="text-white/30">(one per line)</span>
        </label>
        <textarea
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
          rows={4}
          placeholder={"Full gym floor access\nLocker access\n1 trainer consultation / month"}
          className="w-full resize-none rounded-lg border border-line bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/50">
          Accent Color
        </label>
        <div className="flex gap-2">
          {COLOR_OPTIONS.map((c) => (
            <button
              type="button"
              key={c.value}
              onClick={() => setColor(c.value)}
              title={c.label}
              className={`h-9 w-9 rounded-full border-2 transition-all ${
                color === c.value ? "border-white scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input
            type="checkbox"
            checked={recommended}
            onChange={(e) => setRecommended(e.target.checked)}
            className="h-4 w-4 rounded border-line bg-white/5 accent-accent"
          />
          Recommended (flagship tier)
        </label>
        <label className="flex items-center gap-2 text-sm text-white/70">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 rounded border-line bg-white/5 accent-secondary"
          />
          Active
        </label>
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
          {initial ? "Save Changes" : "Add Plan"}
        </button>
      </div>
    </form>
  );
}
