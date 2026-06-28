/**
 * TrainerMembersPage
 * Trainer-facing member list — scoped to members.trainerId === the
 * logged-in trainer's id (same linkage TrainerDashboardPage already
 * uses). Trainers can search/filter their own roster and view a
 * read-only profile, but cannot add, edit, delete, or record payments
 * for any member — that stays an Admin-only capability.
 *
 * This is the page that should be mounted at /trainer/members. It must
 * NOT be the Admin MembersPage (which lists every member in the gym with
 * full Add/Edit/Delete) — that was a route-scoping bug, not an
 * intentional feature for Trainers.
 */
import { useMemo, useState } from "react";
import {
  Phone, Mail, Search, Users, CheckCircle2, Clock, XCircle,
  PauseCircle, X, User, Calendar, Dumbbell,
} from "lucide-react";
import { useAuthContext } from "@context/AuthContext";
import { useMembers } from "@context/MembersContext";
import { Modal } from "@components/common";
import type { Member } from "@apptypes/index";

const STATUS_STYLE: Record<Member["status"], string> = {
  Active: "bg-secondary/10 text-secondary border-secondary/30",
  Trial: "bg-accent/10 text-accent border-accent/30",
  Expired: "bg-red-500/10 text-red-400 border-red-500/30",
  Suspended: "bg-white/5 text-white/50 border-line",
};

const STATUS_ICONS: Record<Member["status"], typeof CheckCircle2> = {
  Active: CheckCircle2,
  Trial: Clock,
  Expired: XCircle,
  Suspended: PauseCircle,
};

const fmtDate = (iso: string) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

function ReadOnlyProfile({ member }: { member: Member }) {
  const balance = Math.max(0, member.totalFees - member.amountPaid);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-4 rounded-xl border border-line/50 bg-white/[0.02] p-5">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-accent/40 bg-white/5">
          {member.photo ? (
            <img src={member.photo} alt={member.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/30"><User size={28} /></div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl tracking-wide text-white">{member.name}</h2>
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLE[member.status]}`}>
              {member.status}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-white/45">Member since {fmtDate(member.joinDate)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
          <p className="flex items-center gap-1.5 text-sm text-white/70"><Phone size={13} /> {member.phone}</p>
          {member.email && <p className="mt-1 flex items-center gap-1.5 text-xs text-white/40 truncate"><Mail size={11} /> {member.email}</p>}
        </div>
        <div className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
          <p className="flex items-center gap-1.5 text-sm text-white/70"><Dumbbell size={13} /> {member.planType || "No plan assigned"}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/40"><Calendar size={11} /> Ends {fmtDate(member.membershipEnd)}</p>
        </div>
      </div>

      <div className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
        <p className="mb-2 text-xs uppercase tracking-widest text-white/35">Payment Status</p>
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">₹{member.amountPaid.toLocaleString("en-IN")} / ₹{member.totalFees.toLocaleString("en-IN")}</span>
          {balance > 0
            ? <span className="text-red-400 font-medium">₹{balance.toLocaleString("en-IN")} due</span>
            : <span className="text-secondary font-medium">Paid in full</span>}
        </div>
      </div>

      {member.medicalNotes && (
        <div className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
          <p className="mb-1 text-xs uppercase tracking-widest text-white/35">Medical Notes</p>
          <p className="text-sm text-white/70">{member.medicalNotes}</p>
        </div>
      )}

      {member.goal && (
        <div className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
          <p className="mb-1 text-xs uppercase tracking-widest text-white/35">Goal</p>
          <p className="text-sm text-white/70">{member.goal}</p>
        </div>
      )}
    </div>
  );
}

export default function TrainerMembersPage() {
  const { user } = useAuthContext();
  const { members } = useMembers();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Member["status"] | "All">("All");
  const [viewMember, setViewMember] = useState<Member | null>(null);

  const myMembers = useMemo(() => members.filter((m) => m.trainerId === user?.id), [members, user?.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myMembers.filter((m) => {
      if (statusFilter !== "All" && m.status !== statusFilter) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.email.toLowerCase().includes(q);
    });
  }, [myMembers, query, statusFilter]);

  const counts = useMemo(() => ({
    all: myMembers.length,
    active: myMembers.filter((m) => m.status === "Active").length,
    trial: myMembers.filter((m) => m.status === "Trial").length,
  }), [myMembers]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">My Members</h1>
        <p className="mt-1 text-sm text-white/45">{filtered.length} of {myMembers.length} member{myMembers.length !== 1 ? "s" : ""} assigned to you</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total", value: counts.all, color: "text-white" },
          { label: "Active", value: counts.active, color: "text-secondary" },
          { label: "Trial", value: counts.trial, color: "text-accent" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-line/50 bg-white/[0.02] p-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-white/40">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + status tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-xs flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, email…"
            className="w-full rounded-lg border border-line bg-white/5 py-2.5 pl-9 pr-8 text-sm text-white placeholder-white/30 outline-none focus:border-accent/50"
          />
          {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X size={13} /></button>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "Active", "Trial", "Expired", "Suspended"] as const).map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === s ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-white/5 text-white/50 hover:text-white/70"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line py-16 text-white/30">
          <Users size={32} strokeWidth={1.25} />
          <p className="text-sm">
            {myMembers.length === 0
              ? "No members assigned to you yet. Once Admin assigns a member to you, they'll show up here."
              : "No members match your search or filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((m) => {
            const StatusIcon = STATUS_ICONS[m.status];
            return (
              <div
                key={m.id}
                onClick={() => setViewMember(m)}
                className="flex cursor-pointer flex-col gap-4 rounded-xl border border-line bg-card p-4 transition-colors hover:border-white/15 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4 sm:flex-1">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-white/5">
                    {m.photo ? <img src={m.photo} alt={m.name} className="h-full w-full object-cover" /> : <User size={18} className="text-white/30" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-body text-sm font-semibold text-white">{m.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-xs text-white/45">
                      <span className="inline-flex items-center gap-1"><Phone size={11} /> {m.phone}</span>
                      {m.email && <span className="inline-flex items-center gap-1 truncate"><Mail size={11} /> {m.email}</span>}
                    </p>
                    <p className="mt-1 text-[11px] text-white/30">
                      {m.planType || "No plan assigned"} · Member since {fmtDate(m.joinDate)}
                    </p>
                  </div>
                </div>
                <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLE[m.status]}`}>
                  <StatusIcon size={10} /> {m.status}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Read-only profile modal */}
      <Modal open={!!viewMember} onClose={() => setViewMember(null)} title="Member Profile" maxWidth="max-w-2xl">
        {viewMember && <ReadOnlyProfile member={viewMember} />}
      </Modal>
    </div>
  );
}
