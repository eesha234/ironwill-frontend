/**
 * ApprovalsPage
 * Admin-only module: review self-service Trainer/Member signups and
 * Approve or Reject them before they can access their dashboard.
 *
 * Data source: authService's stored accounts (the real signup records —
 * see src/services/authService.ts). This is the frontend's source of
 * truth for accountStatus today; once a backend exists, only the calls
 * inside this component need to change, not the UI/workflow below.
 */
import { useEffect, useMemo, useState } from "react";
import {
  Mail,
  Phone,
  Calendar,
  ShieldCheck,
  ShieldX,
  Clock,
  Eye,
  Check,
  X,
  Users,
  Dumbbell,
  Inbox,
} from "lucide-react";
import { Modal } from "@components/common";
import { getAllUsers, setAccountStatus } from "@services/index";
import { useTrainers } from "@context/TrainersContext";
import { useMembers } from "@context/MembersContext";
import type { AccountStatus, AuthUser } from "@apptypes/index";

type Tab = "Trainer" | "Member";

/* ── helpers ─────────────────────────────────────────────────────────── */
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Avatar({ user }: { user: AuthUser }) {
  if (user.photo) {
    return (
      <img
        src={user.photo}
        alt={user.name}
        className="h-12 w-12 shrink-0 rounded-xl object-cover"
      />
    );
  }
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/30 to-accent/10 font-display text-sm text-accent">
      {initials}
    </div>
  );
}

const STATUS_STYLE: Record<AccountStatus, string> = {
  Pending: "text-amber-400 bg-amber-400/10 border-amber-400/25",
  Trial: "text-accent bg-accent/10 border-accent/25",
  Approved: "text-secondary bg-secondary/10 border-secondary/25",
  Rejected: "text-red-400 bg-red-400/10 border-red-400/25",
  Suspended: "text-red-400 bg-red-400/10 border-red-400/25",
};

const STATUS_ICON: Record<AccountStatus, typeof Clock> = {
  Pending: Clock,
  Trial: Clock,
  Approved: ShieldCheck,
  Rejected: ShieldX,
  Suspended: ShieldX,
};

function StatusBadge({ status }: { status: AccountStatus }) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${STATUS_STYLE[status]}`}
    >
      <Icon size={11} /> {status}
    </span>
  );
}

/* ── detail modal ────────────────────────────────────────────────────── */
interface DetailModalProps {
  user: AuthUser;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
}

function DetailModal({ user, onClose, onApprove, onReject }: DetailModalProps) {
  return (
    <Modal open onClose={onClose} title="Applicant Details" maxWidth="max-w-md">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <Avatar user={user} />
          <div>
            <p className="font-body text-base font-semibold text-white">{user.name}</p>
            <p className="font-body text-xs text-white/45">{user.role}</p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={user.accountStatus} />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-line bg-ink p-4">
          <div className="flex items-center gap-3 text-sm text-white/70">
            <Phone size={14} className="shrink-0 text-white/35" />
            {user.phone}
          </div>
          <div className="flex items-center gap-3 text-sm text-white/70">
            <Mail size={14} className="shrink-0 text-white/35" />
            {user.email}
          </div>
          <div className="flex items-center gap-3 text-sm text-white/70">
            <Calendar size={14} className="shrink-0 text-white/35" />
            Registered on {fmtDate(user.createdAt)}
          </div>
        </div>

        {user.accountStatus === "Pending" && (
          <div className="flex gap-3">
            <button
              onClick={onReject}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg border border-red-400/30 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-400/10"
            >
              <X size={15} /> Reject
            </button>
            <button
              onClick={onApprove}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-accent py-2.5 text-sm font-semibold text-ink shadow-glow-accent transition-colors hover:bg-accent-glow"
            >
              <Check size={15} /> Approve
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ── reusable confirm dialog (approve/reject) ───────────────────────── */
interface DecisionDialogProps {
  user: AuthUser;
  decision: "Approved" | "Rejected";
  onConfirm: () => void;
  onClose: () => void;
}

function DecisionDialog({ user, decision, onConfirm, onClose }: DecisionDialogProps) {
  const isApprove = decision === "Approved";
  return (
    <Modal
      open
      onClose={onClose}
      title={isApprove ? "Approve Account" : "Reject Account"}
      maxWidth="max-w-sm"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            isApprove ? "bg-secondary/10 text-secondary" : "bg-red-500/10 text-red-400"
          }`}
        >
          {isApprove ? <ShieldCheck size={22} /> : <ShieldX size={22} />}
        </div>
        <p className="text-sm text-white/65">
          {isApprove ? (
            <>
              Grant <span className="text-white">{user.name}</span> dashboard access as a{" "}
              {user.role}?
            </>
          ) : (
            <>
              Reject <span className="text-white">{user.name}</span>'s registration request?
              They won't be able to access a dashboard.
            </>
          )}
        </p>
        <div className="mt-2 flex w-full gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-line py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              isApprove
                ? "bg-accent text-ink hover:bg-accent-glow"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {isApprove ? "Approve" : "Reject"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ── card ─────────────────────────────────────────────────────────────── */
interface ApplicantCardProps {
  user: AuthUser;
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
}

function ApplicantCard({ user, onView, onApprove, onReject }: ApplicantCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4 transition-colors hover:border-white/15 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4 sm:flex-1">
        <Avatar user={user} />
        <div className="min-w-0">
          <p className="truncate font-body text-sm font-semibold text-white">{user.name}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body text-xs text-white/45">
            <span className="inline-flex items-center gap-1">
              <Phone size={11} /> {user.phone}
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <Mail size={11} /> {user.email}
            </span>
          </p>
          <p className="mt-1 flex items-center gap-1 font-body text-[11px] text-white/30">
            <Calendar size={11} /> Registered {fmtDate(user.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <StatusBadge status={user.accountStatus} />

        <div className="flex items-center gap-2">
          <button
            onClick={onView}
            title="View"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-white/55 transition-colors hover:border-white/25 hover:text-white"
          >
            <Eye size={15} />
          </button>
          {user.accountStatus === "Pending" && (
            <>
              <button
                onClick={onReject}
                title="Reject"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-400/25 text-red-400 transition-colors hover:bg-red-400/10"
              >
                <X size={15} />
              </button>
              <button
                onClick={onApprove}
                title="Approve"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-ink shadow-glow-accent transition-colors hover:bg-accent-glow"
              >
                <Check size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── main page ────────────────────────────────────────────────────────── */
export default function ApprovalsPage() {
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [tab, setTab] = useState<Tab>("Trainer");
  const [viewing, setViewing] = useState<AuthUser | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<{
    user: AuthUser;
    decision: "Approved" | "Rejected";
  } | null>(null);

  const { addTrainerFromAccount } = useTrainers();
  const { addMemberFromAccount } = useMembers();

  async function refresh() {
    const data = await getAllUsers();
    setUsers(data);
  }

  useEffect(() => {
    refresh();
  }, []);

  function sortPendingFirst(a: AuthUser, b: AuthUser) {
    const rank = (s: AccountStatus) => (s === "Pending" ? 0 : 1);
    const r = rank(a.accountStatus) - rank(b.accountStatus);
    if (r !== 0) return r;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  }

  const trainers = useMemo(
    () => users.filter((u) => u.role === "Trainer").sort(sortPendingFirst),
    [users]
  );
  const members = useMemo(
    () => users.filter((u) => u.role === "Member").sort(sortPendingFirst),
    [users]
  );

  const list = tab === "Trainer" ? trainers : members;
  const pendingCount =
    tab === "Trainer"
      ? trainers.filter((u) => u.accountStatus === "Pending").length
      : members.filter((u) => u.accountStatus === "Pending").length;

  async function applyDecision(userId: string, decision: "Approved" | "Rejected") {
    const target = users.find((u) => u.id === userId);
    await setAccountStatus(userId, decision);
    if (decision === "Approved" && target) {
      if (target.role === "Trainer") addTrainerFromAccount(target);
      else if (target.role === "Member") addMemberFromAccount(target);
    }
    await refresh();
    setViewing(null);
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl tracking-wide text-white">Pending Approvals</h1>
        <p className="mt-1 text-sm text-white/45">
          Review Trainer and Member signups before granting dashboard access.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex w-fit gap-1 rounded-xl border border-line bg-card p-1">
        {[
          {
            key: "Trainer" as Tab,
            label: "Pending Trainers",
            icon: Dumbbell,
            count: trainers.filter((u) => u.accountStatus === "Pending").length,
          },
          {
            key: "Member" as Tab,
            label: "Pending Members",
            icon: Users,
            count: members.filter((u) => u.accountStatus === "Pending").length,
          },
        ].map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-body font-medium transition-colors ${
              tab === key ? "bg-accent text-ink" : "text-white/55 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={14} />
            {label}
            {count > 0 && (
              <span
                className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                  tab === key ? "bg-ink/20 text-ink" : "bg-accent text-ink"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      <p className="text-xs font-body text-white/35">
        {pendingCount} awaiting review &middot; {list.length} total{" "}
        {tab === "Trainer" ? "trainer" : "member"} signup{list.length !== 1 ? "s" : ""}
      </p>

      {/* List */}
      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-white/25">
          <Inbox size={36} strokeWidth={1.25} />
          <p className="font-body text-sm">
            No {tab === "Trainer" ? "trainer" : "member"} signups yet.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {list.map((u) => (
            <ApplicantCard
              key={u.id}
              user={u}
              onView={() => setViewing(u)}
              onApprove={() => setDecisionTarget({ user: u, decision: "Approved" })}
              onReject={() => setDecisionTarget({ user: u, decision: "Rejected" })}
            />
          ))}
        </div>
      )}

      {/* View modal */}
      {viewing && (
        <DetailModal
          user={viewing}
          onClose={() => setViewing(null)}
          onApprove={() => setDecisionTarget({ user: viewing, decision: "Approved" })}
          onReject={() => setDecisionTarget({ user: viewing, decision: "Rejected" })}
        />
      )}

      {/* Approve/Reject confirm */}
      {decisionTarget && (
        <DecisionDialog
          user={decisionTarget.user}
          decision={decisionTarget.decision}
          onConfirm={() => applyDecision(decisionTarget.user.id, decisionTarget.decision)}
          onClose={() => setDecisionTarget(null)}
        />
      )}
    </div>
  );
}
