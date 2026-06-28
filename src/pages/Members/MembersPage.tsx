import { useMemo, useState } from "react";
import {
  Pencil, Phone, Plus, Search, Trash2, User, Eye,
  Filter, ChevronDown, Users, CheckCircle2, Clock, XCircle, PauseCircle,
} from "lucide-react";
import { useMembers } from "@context/MembersContext";
import { Modal, ConfirmDialog } from "@components/common";
import type { Member, NewMemberInput } from "@apptypes/index";
import MemberForm from "./MemberForm";
import MemberProfile from "./MemberProfile";

const STATUS_STYLES: Record<Member["status"], string> = {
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

const GENDERS = { M: "Male", F: "Female", O: "Other" } as const;

export default function MembersPage() {
  const { members, addMember, updateMember, deleteMember } = useMembers();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Member["status"] | "All">("All");
  const [genderFilter, setGenderFilter] = useState<"All" | "M" | "F" | "O">("All");
  const [filterOpen, setFilterOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);
  const [viewMember, setViewMember] = useState<Member | null>(null);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== "All" && m.status !== statusFilter) return false;
      if (genderFilter !== "All" && m.gender !== genderFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        (m.altPhone && m.altPhone.includes(q)) ||
        m.email.toLowerCase().includes(q) ||
        m.planType.toLowerCase().includes(q) ||
        m.trainerName.toLowerCase().includes(q) ||
        (m.address && m.address.toLowerCase().includes(q))
      );
    });
  }, [members, query, statusFilter, genderFilter]);

  const counts = useMemo(() => ({
    all: members.length,
    active: members.filter((m) => m.status === "Active").length,
    trial: members.filter((m) => m.status === "Trial").length,
    expired: members.filter((m) => m.status === "Expired").length,
    suspended: members.filter((m) => m.status === "Suspended").length,
  }), [members]);

  const openAddForm = () => { setEditingMember(null); setFormOpen(true); };
  const openEditForm = (member: Member) => { setEditingMember(member); setFormOpen(true); };

  const handleSubmit = async (input: NewMemberInput) => {
    try {
      if (editingMember) await updateMember(editingMember.id, input);
      else await addMember(input);
      setFormOpen(false);
      setEditingMember(null);
    } catch (err: any) {
      alert(err.message ?? "Failed to save member");
    }
  };

  // Stat cards
  const statCards = [
    { label: "Total Members", value: counts.all, icon: Users, color: "text-white" },
    { label: "Active", value: counts.active, icon: CheckCircle2, color: "text-secondary" },
    { label: "Trial", value: counts.trial, icon: Clock, color: "text-accent" },
    { label: "Expired", value: counts.expired, icon: XCircle, color: "text-red-400" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide text-white">Members</h1>
          <p className="mt-1 text-sm text-white/45">
            {filteredMembers.length} of {members.length} member{members.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink shadow-glow-accent transition-colors hover:bg-accent-glow">
          <Plus size={16} /> Add Member
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statCards.map((s) => (
          <button key={s.label}
            onClick={() => setStatusFilter(s.label === "Total Members" ? "All" : s.label as Member["status"])}
            className={`rounded-xl border p-4 text-left transition-colors ${(s.label === "Total Members" ? statusFilter === "All" : statusFilter === s.label) ? "border-accent/40 bg-accent/5" : "border-line/50 bg-white/[0.02] hover:bg-white/[0.04]"}`}>
            <s.icon size={18} className={s.color} />
            <p className={`mt-2 text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="mt-0.5 text-xs text-white/40">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone, email, plan, trainer..."
            className="w-full rounded-lg border border-line bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent/50" />
        </div>
        <div className="relative">
          <button onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors ${filterOpen || genderFilter !== "All" ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-white/5 text-white/70 hover:bg-white/10"}`}>
            <Filter size={14} /> Filters
            {genderFilter !== "All" && <span className="ml-1 h-4 w-4 rounded-full bg-accent text-[9px] font-bold text-ink flex items-center justify-center">1</span>}
            <ChevronDown size={14} className={`transition-transform ${filterOpen ? "rotate-180" : ""}`} />
          </button>
          {filterOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border border-line bg-ink-raised/95 p-3 shadow-premium backdrop-blur-sm">
              <p className="mb-2 text-[10px] uppercase tracking-widest text-white/35">Gender</p>
              {(["All", "M", "F", "O"] as const).map((g) => (
                <button key={g} onClick={() => { setGenderFilter(g); setFilterOpen(false); }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${genderFilter === g ? "bg-accent/10 text-accent" : "text-white/70 hover:bg-white/5"}`}>
                  {genderFilter === g && <CheckCircle2 size={12} />}
                  {g === "All" ? "All Genders" : GENDERS[g]}
                </button>
              ))}
              {genderFilter !== "All" && (
                <button onClick={() => { setGenderFilter("All"); setFilterOpen(false); }}
                  className="mt-2 w-full rounded-lg border border-line px-3 py-1.5 text-xs text-white/40 hover:text-white/70">
                  Clear Filter
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["All", "Active", "Trial", "Expired", "Suspended"] as const).map((s) => {
          const count = s === "All" ? counts.all : counts[s.toLowerCase() as keyof typeof counts];
          return (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === s ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-white/5 text-white/50 hover:text-white/70"}`}>
              {s} <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${statusFilter === s ? "bg-accent/20" : "bg-white/10"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-ink-raised shadow-glass">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wide text-white/40">
                <th className="px-5 py-3 font-medium">Member</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="px-5 py-3 font-medium">Trainer</th>
                <th className="px-5 py-3 font-medium">Payment</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Expires</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => {
                const balance = member.totalFees - member.amountPaid;
                const daysLeft = member.membershipEnd
                  ? Math.ceil((new Date(member.membershipEnd).getTime() - Date.now()) / 86400000)
                  : null;
                const StatusIcon = STATUS_ICONS[member.status];
                return (
                  <tr key={member.id} className="border-b border-line/60 last:border-0 hover:bg-white/[0.02] cursor-pointer"
                    onClick={() => setViewMember(member)}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-line bg-white/5">
                          {member.photo ? (
                            <img src={member.photo} alt={member.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white/30">
                              <User size={16} />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-white">{member.name}</p>
                          <p className="text-xs text-white/40">
                            {GENDERS[member.gender]}
                            {member.dateOfBirth && ` · DOB: ${member.dateOfBirth}`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="flex items-center gap-1.5 text-white/70"><Phone size={12} /> {member.phone}</p>
                      {member.email && <p className="text-xs text-white/40 truncate max-w-[160px]">{member.email}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-white/70">{member.planType || "—"}</td>
                    <td className="px-5 py-3.5 text-white/70">{member.trainerName || member.trainer || "—"}</td>
                    <td className="px-5 py-3.5">
                      {member.totalFees > 0 ? (
                        <div>
                          <p className="text-white/70 text-xs">₹{member.amountPaid.toLocaleString("en-IN")} / ₹{member.totalFees.toLocaleString("en-IN")}</p>
                          {balance > 0 && <p className="text-xs text-red-400">₹{balance.toLocaleString("en-IN")} due</p>}
                          {balance <= 0 && <p className="text-xs text-secondary">Paid ✓</p>}
                        </div>
                      ) : (
                        <span className="text-white/30">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLES[member.status]}`}>
                        <StatusIcon size={10} />
                        {member.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {daysLeft !== null ? (
                        <span className={`text-xs font-medium ${daysLeft < 0 ? "text-red-400" : daysLeft <= 7 ? "text-amber-400" : "text-white/50"}`}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)}d ago` : daysLeft === 0 ? "Today" : `${daysLeft}d`}
                        </span>
                      ) : <span className="text-white/30">—</span>}
                    </td>
                    <td className="px-5 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setViewMember(member)} title="View profile"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-white/60 transition-colors hover:bg-white/5 hover:text-accent">
                          <Eye size={13} />
                        </button>
                        <button onClick={() => openEditForm(member)} title="Edit member"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-white/60 transition-colors hover:bg-white/5 hover:text-white">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => setDeleteTarget(member)} title="Delete member"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-red-400 transition-colors hover:bg-red-500/10 hover:border-red-500/30">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <Users size={32} className="mx-auto mb-3 text-white/15" />
                    <p className="text-white/40">
                      {query || statusFilter !== "All" || genderFilter !== "All"
                        ? "No members match your search or filters."
                        : "No members yet. Add your first member to get started."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditingMember(null); }}
        title={editingMember ? "Edit Member" : "Add New Member"} maxWidth="max-w-3xl">
        <MemberForm initial={editingMember} onSubmit={handleSubmit}
          onCancel={() => { setFormOpen(false); setEditingMember(null); }} />
      </Modal>

      {/* Member Profile Modal */}
      <Modal open={!!viewMember} onClose={() => setViewMember(null)}
        title="Member Profile" maxWidth="max-w-2xl">
        {viewMember && (
          <MemberProfile member={viewMember} onClose={() => setViewMember(null)} />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Member"
        message={`Permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete Member"
        onConfirm={async () => { if (deleteTarget) { try { await deleteMember(deleteTarget.id); } catch(e:any){alert(e.message);} } }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
