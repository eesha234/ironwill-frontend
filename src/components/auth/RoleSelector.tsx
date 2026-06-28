import { Settings, Dumbbell, User } from "lucide-react";
import type { UserRole } from "@apptypes/index";

interface RoleSelectorProps {
  value: UserRole | null;
  onChange: (role: UserRole) => void;
  error?: string;
}

const ROLE_OPTIONS: { role: UserRole; label: string; icon: typeof Settings; desc: string }[] = [
  { role: "Admin", label: "Admin", icon: Settings, desc: "Full gym control" },
  { role: "Trainer", label: "Trainer", icon: Dumbbell, desc: "Train members" },
  { role: "Member", label: "Member", icon: User, desc: "Train & track" },
];

/**
 * Three-card single-select role picker. Selecting one visually highlights
 * it with the accent cyan border/glow and deselects the others.
 */
export default function RoleSelector({ value, onChange, error }: RoleSelectorProps) {
  return (
    <div>
      <p className="mb-2 font-body text-xs font-medium uppercase tracking-wider text-white/50">
        I am signing up as
      </p>
      <div className="grid grid-cols-3 gap-3">
        {ROLE_OPTIONS.map(({ role, label, icon: Icon, desc }) => {
          const selected = value === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => onChange(role)}
              aria-pressed={selected}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-4 transition-all duration-300 ease-premium
                ${
                  selected
                    ? "border-accent/60 bg-accent/10 shadow-glow-accent"
                    : "border-line bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
                }`}
            >
              <Icon size={20} className={selected ? "text-accent" : "text-white/50"} />
              <span className={`font-body text-xs font-semibold ${selected ? "text-white" : "text-white/70"}`}>
                {label}
              </span>
              <span className="font-body text-[10px] text-white/35">{desc}</span>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 font-body text-xs text-red-400">{error}</p>}
    </div>
  );
}
