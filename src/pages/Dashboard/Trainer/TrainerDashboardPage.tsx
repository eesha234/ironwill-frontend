/**
 * TrainerDashboardPage
 * Overview screen for the Trainer role. Only reachable once accountStatus
 * is "Approved" (see RequireRole guard).
 *
 * "My Members" reads directly from MembersContext, filtered by
 * member.trainerId === the logged-in trainer's id. Because approved
 * Trainer/Member signups are linked 1:1 with their AuthUser.id (see
 * TrainersContext.addTrainerFromAccount / MembersContext.addMemberFromAccount),
 * any member assigned to this trainer — whether added by Admin via the
 * Members form or self-approved later — shows up here automatically.
 * When Payments, Attendance, and Notifications are wired up, they key off
 * the same memberId/trainerId fields, so they will plug into this same
 * list without further changes here.
 */
import { useMemo } from "react";
import { Phone, Mail, Calendar, Users, ClipboardList } from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";
import type { Member } from "@apptypes/index";

function fmtDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function Avatar({ name, photo }: { name: string; photo?: string | null }) {
  if (photo) {
    return <img src={photo} alt={name} className="h-11 w-11 shrink-0 rounded-xl object-cover" />;
  }
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/30 to-accent/10 font-display text-sm text-accent">
      {initials}
    </div>
  );
}

const STATUS_STYLE: Record<Member["status"], string> = {
  Active: "text-secondary bg-secondary/10 border-secondary/25",
  Trial: "text-accent bg-accent/10 border-accent/25",
  Expired: "text-red-400 bg-red-400/10 border-red-400/25",
  Suspended: "text-white/50 bg-white/5 border-line",
};

export default function TrainerDashboardPage() {
  const { user } = useAuthContext();
  const { members } = useMembers();

  const myMembers = useMemo(
    () => members.filter((m) => m.trainerId === user?.id),
    [members, user?.id]
  );

  const counts = useMemo(
    () => ({
      total: myMembers.length,
      active: myMembers.filter((m) => m.status === "Active").length,
      trial: myMembers.filter((m) => m.status === "Trial").length,
    }),
    [myMembers]
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Greeting */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">
          Welcome back, <span className="text-accent">{user?.name?.split(" ")[0] ?? "Coach"}</span>
        </h1>
        <p className="mt-1 text-sm text-white/45">Here's who you're training right now.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-card p-5">
          <Users size={18} className="text-accent" />
          <p className="mt-2 font-display text-3xl tracking-wide text-accent">{counts.total}</p>
          <p className="mt-0.5 text-xs text-white/40">Assigned Members</p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <ClipboardList size={18} className="text-secondary" />
          <p className="mt-2 font-display text-3xl tracking-wide text-secondary">{counts.active}</p>
          <p className="mt-0.5 text-xs text-white/40">Active</p>
        </div>
        <div className="col-span-2 rounded-xl border border-line bg-card p-5 sm:col-span-1">
          <Calendar size={18} className="text-amber-400" />
          <p className="mt-2 font-display text-3xl tracking-wide text-amber-400">{counts.trial}</p>
          <p className="mt-0.5 text-xs text-white/40">On Trial</p>
        </div>
      </div>

      {/* My Members */}
      <div>
        <p className="mb-3 text-xs font-body font-semibold uppercase tracking-widest text-white/40">
          My Members
        </p>

        {myMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line py-16 text-white/30">
            <Users size={32} strokeWidth={1.25} />
            <p className="text-sm">
              No members assigned to you yet. Once Admin assigns a member to you, they'll show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myMembers.map((m) => (
              <div
                key={m.id}
                className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4 transition-colors hover:border-white/15 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4 sm:flex-1">
                  <Avatar name={m.name} photo={m.photo} />
                  <div className="min-w-0">
                    <p className="truncate font-body text-sm font-semibold text-white">{m.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-xs text-white/45">
                      <span className="inline-flex items-center gap-1">
                        <Phone size={11} /> {m.phone}
                      </span>
                      {m.email && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <Mail size={11} /> {m.email}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-[11px] text-white/30">
                      {m.planType || "No plan assigned"} · Member since {fmtDate(m.joinDate)}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLE[m.status]}`}
                >
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
