import { useState, useMemo, useEffect } from "react";
import type { ReactNode } from "react";
import {
  MessageCircle, Mail, Phone, Plus, Search,
  Filter, ChevronDown, X, CheckCircle2, Clock, XCircle,
  Inbox,
} from "lucide-react";

/* Custom Instagram icon (removed from lucide-react) */
function Instagram({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
    </svg>
  );
}
import { Modal } from "@components/common";

/* ── Types ────────────────────────────────────────────────────────── */
type Channel = "WhatsApp" | "Instagram" | "Email" | "Call";
type Status  = "New" | "In Progress" | "Resolved";

interface Inquiry {
  id: string;
  name: string;
  contact: string;
  channel: Channel;
  subject: string;
  message: string;
  status: Status;
  date: string; // ISO date string
  notes?: string;
}

type NewInquiryInput = Omit<Inquiry, "id" | "date">;

/* ── Persistence ──────────────────────────────────────────────────── */
const STORAGE_KEY = "ironwill.inquiries.v1";

const SEED: Inquiry[] = [
  {
    id: "inq-001",
    name: "Rahul Sharma",
    contact: "+91 98765 43210",
    channel: "WhatsApp",
    subject: "Monthly Membership Plans",
    message: "Hi, I wanted to know about your monthly and quarterly membership plans and the facilities included.",
    status: "New",
    date: new Date(Date.now() - 1 * 86400000).toISOString().split("T")[0],
  },
  {
    id: "inq-002",
    name: "Priya Patil",
    contact: "@priya.fitlife",
    channel: "Instagram",
    subject: "Personal Trainer – Early Morning",
    message: "Hey! Saw your reel. Is a personal trainer available for early morning sessions between 6–7 AM?",
    status: "In Progress",
    date: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
    notes: "Replied via DM, waiting for confirmation.",
  },
  {
    id: "inq-003",
    name: "Amit Desai",
    contact: "amit.desai@gmail.com",
    channel: "Email",
    subject: "Corporate Group Membership",
    message: "We are a team of 15 employees looking for corporate group memberships. Please share your best rates.",
    status: "New",
    date: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
  },
  {
    id: "inq-004",
    name: "Sneha More",
    contact: "+91 91234 56789",
    channel: "Call",
    subject: "Weekend Timings & Parking",
    message: "Called to ask about working hours on weekends and whether there is parking available near the gym.",
    status: "Resolved",
    date: new Date(Date.now() - 3 * 86400000).toISOString().split("T")[0],
    notes: "Informed about weekend hours (7AM–8PM) and nearby parking.",
  },
  {
    id: "inq-005",
    name: "Kiran Jadhav",
    contact: "+91 87654 32109",
    channel: "WhatsApp",
    subject: "Diet & Nutrition Guidance",
    message: "Do you offer diet plans or nutrition counselling along with the gym membership?",
    status: "New",
    date: new Date(Date.now() - 4 * 86400000).toISOString().split("T")[0],
  },
  {
    id: "inq-006",
    name: "Neha Kulkarni",
    contact: "neha.k@outlook.com",
    channel: "Email",
    subject: "Yoga & Zumba Classes",
    message: "I would love to join yoga or Zumba. Are these included in the standard plan or charged separately?",
    status: "In Progress",
    date: new Date(Date.now() - 5 * 86400000).toISOString().split("T")[0],
  },
];

function loadInquiries(): Inquiry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* fall through */ }
  return SEED;
}

function makeId() {
  return `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/* ── Channel / Status config ──────────────────────────────────────── */
const CHANNEL_ICON: Record<Channel, (props: { size?: number; className?: string }) => ReactNode> = {
  WhatsApp:  MessageCircle,
  Instagram: Instagram,
  Email:     Mail,
  Call:      Phone,
};

const CHANNEL_STYLE: Record<Channel, string> = {
  WhatsApp:  "text-emerald-400 bg-emerald-400/10 border-emerald-400/25",
  Instagram: "text-pink-400   bg-pink-400/10   border-pink-400/25",
  Email:     "text-accent     bg-accent/10     border-accent/25",
  Call:      "text-amber-400  bg-amber-400/10  border-amber-400/25",
};

const STATUS_STYLE: Record<Status, string> = {
  "New":         "text-accent     bg-accent/10     border-accent/25",
  "In Progress": "text-amber-400  bg-amber-400/10  border-amber-400/25",
  "Resolved":    "text-secondary  bg-secondary/10  border-secondary/25",
};

const STATUS_ICON: Record<Status, typeof Clock> = {
  "New":         Clock,
  "In Progress": Clock,
  "Resolved":    CheckCircle2,
};

const ALL_CHANNELS: Channel[] = ["WhatsApp", "Instagram", "Email", "Call"];
const ALL_STATUSES: Status[]   = ["New", "In Progress", "Resolved"];

/* ── Helper ───────────────────────────────────────────────────────── */
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
}

function Avatar({ name }: { name: string }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const colors = [
    "from-accent/30 to-accent/10 text-accent",
    "from-secondary/30 to-secondary/10 text-secondary",
    "from-purple-400/30 to-purple-400/10 text-purple-300",
    "from-amber-400/30 to-amber-400/10 text-amber-300",
  ];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center font-bold text-xs shrink-0`}>
      {initials}
    </div>
  );
}

/* ── Add / Edit Form Modal ────────────────────────────────────────── */
interface InquiryFormProps {
  initial?: Inquiry;
  onClose: () => void;
  onSubmit: (data: NewInquiryInput) => void;
}

function InquiryForm({ initial, onClose, onSubmit }: InquiryFormProps) {
  const [name,    setName]    = useState(initial?.name    ?? "");
  const [contact, setContact] = useState(initial?.contact ?? "");
  const [channel, setChannel] = useState<Channel>(initial?.channel ?? "WhatsApp");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [message, setMessage] = useState(initial?.message ?? "");
  const [status,  setStatus]  = useState<Status>(initial?.status  ?? "New");
  const [notes,   setNotes]   = useState(initial?.notes   ?? "");
  const [errors,  setErrors]  = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim())    e.name    = "Name is required";
    if (!contact.trim()) e.contact = "Contact is required";
    if (!subject.trim()) e.subject = "Subject is required";
    if (!message.trim()) e.message = "Message is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit() {
    if (!validate()) return;
    onSubmit({ name: name.trim(), contact: contact.trim(), channel, subject: subject.trim(), message: message.trim(), status, notes: notes.trim() });
  }

  const fieldCls = "w-full bg-ink border border-line rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-accent/50 transition-colors font-body";
  const labelCls = "block text-xs font-medium text-white/50 font-body mb-1.5 uppercase tracking-wide";
  const errCls   = "text-xs text-red-400 mt-1";

  return (
    <Modal open title={initial ? "Edit Enquiry" : "Add Enquiry"} onClose={onClose}>
      <div className="space-y-4">

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Name *</label>
            <input className={fieldCls} placeholder="Full name" value={name} onChange={e => setName(e.target.value)} />
            {errors.name && <p className={errCls}>{errors.name}</p>}
          </div>
          <div>
            <label className={labelCls}>Contact *</label>
            <input className={fieldCls} placeholder="+91 / email / @handle" value={contact} onChange={e => setContact(e.target.value)} />
            {errors.contact && <p className={errCls}>{errors.contact}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Channel</label>
            <select className={fieldCls} value={channel} onChange={e => setChannel(e.target.value as Channel)}>
              {ALL_CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select className={fieldCls} value={status} onChange={e => setStatus(e.target.value as Status)}>
              {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Subject *</label>
          <input className={fieldCls} placeholder="Brief topic" value={subject} onChange={e => setSubject(e.target.value)} />
          {errors.subject && <p className={errCls}>{errors.subject}</p>}
        </div>

        <div>
          <label className={labelCls}>Message *</label>
          <textarea className={`${fieldCls} resize-none`} rows={3} placeholder="What did they ask?" value={message} onChange={e => setMessage(e.target.value)} />
          {errors.message && <p className={errCls}>{errors.message}</p>}
        </div>

        <div>
          <label className={labelCls}>Internal Notes</label>
          <textarea className={`${fieldCls} resize-none`} rows={2} placeholder="Follow-up notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div className="flex gap-3 pt-1">
          <button onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-line text-white/55 hover:text-white hover:border-white/20 text-sm font-body font-medium transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit}
            className="flex-1 py-2.5 rounded-lg bg-accent hover:bg-accent-glow text-ink text-sm font-body font-semibold transition-colors shadow-glow-accent">
            {initial ? "Save Changes" : "Add Enquiry"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/* ── Detail Panel ─────────────────────────────────────────────────── */
interface DetailPanelProps {
  inquiry: Inquiry;
  onClose: () => void;
  onUpdateStatus: (id: string, status: Status) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function DetailPanel({ inquiry, onClose, onUpdateStatus, onEdit, onDelete }: DetailPanelProps) {
  const ChanIcon = CHANNEL_ICON[inquiry.channel];
  const StatIcon = STATUS_ICON[inquiry.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end" onClick={onClose}>
      <div
        className="relative h-full w-full max-w-md bg-ink-raised border-l border-line shadow-premium overflow-y-auto animate-fade-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-ink-raised border-b border-line px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-sm font-body font-semibold text-white">Enquiry Detail</h3>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">

          {/* Identity */}
          <div className="flex items-center gap-4">
            <Avatar name={inquiry.name} />
            <div>
              <p className="text-white font-body font-semibold">{inquiry.name}</p>
              <p className="text-white/45 text-sm font-body">{inquiry.contact}</p>
            </div>
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${CHANNEL_STYLE[inquiry.channel]}`}>
              <ChanIcon size={12} /> {inquiry.channel}
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLE[inquiry.status]}`}>
              <StatIcon size={11} /> {inquiry.status}
            </span>
            <span className="text-white/30 text-xs self-center">{fmtDate(inquiry.date)}</span>
          </div>

          {/* Subject + Message */}
          <div className="space-y-3">
            <div className="bg-ink border border-line rounded-xl p-4">
              <p className="text-white/35 text-[10px] uppercase tracking-wider font-body mb-1">Subject</p>
              <p className="text-white font-body font-medium text-sm">{inquiry.subject}</p>
            </div>
            <div className="bg-ink border border-line rounded-xl p-4">
              <p className="text-white/35 text-[10px] uppercase tracking-wider font-body mb-1">Message</p>
              <p className="text-white/75 text-sm font-body leading-relaxed">{inquiry.message}</p>
            </div>
            {inquiry.notes && (
              <div className="bg-amber-400/5 border border-amber-400/15 rounded-xl p-4">
                <p className="text-amber-400/60 text-[10px] uppercase tracking-wider font-body mb-1">Internal Notes</p>
                <p className="text-white/65 text-sm font-body leading-relaxed">{inquiry.notes}</p>
              </div>
            )}
          </div>

          {/* Update status */}
          <div>
            <p className="text-white/35 text-[10px] uppercase tracking-wider font-body mb-2.5">Update Status</p>
            <div className="grid grid-cols-3 gap-2">
              {ALL_STATUSES.map(st => {
                const active = inquiry.status === st;
                return (
                  <button
                    key={st}
                    onClick={() => onUpdateStatus(inquiry.id, st)}
                    className={`py-2 rounded-lg text-xs font-body font-medium transition-all border ${
                      active
                        ? `${STATUS_STYLE[st]}`
                        : "text-white/40 border-line hover:text-white hover:border-white/25"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1 border-t border-line">
            <button
              onClick={onEdit}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-line text-white/55 hover:text-white hover:border-white/25 text-sm font-body transition-colors"
            >
              Edit
            </button>
            <button
              onClick={onDelete}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-red-400/25 text-red-400 hover:bg-red-400/10 text-sm font-body transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main Page ────────────────────────────────────────────────────── */
export default function InquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>(loadInquiries);

  // Persist
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(inquiries)); } catch { /* ignore */ }
  }, [inquiries]);

  // Filters
  const [search,    setSearch]    = useState("");
  const [chanFilter,setChanFilter]= useState<Channel | "All">("All");
  const [statFilter,setStatFilter]= useState<Status  | "All">("All");
  const [filterOpen,setFilterOpen]= useState(false);

  // UI state
  const [selected,  setSelected]  = useState<Inquiry | null>(null);
  const [formOpen,  setFormOpen]  = useState(false);
  const [editTarget,setEditTarget]= useState<Inquiry | null>(null);
  const [deleteTarget,setDeleteTarget] = useState<Inquiry | null>(null);

  /* CRUD */
  function addInquiry(data: NewInquiryInput) {
    const inq: Inquiry = { ...data, id: makeId(), date: new Date().toISOString().split("T")[0] };
    setInquiries(prev => [inq, ...prev]);
    setFormOpen(false);
  }
  function updateInquiry(id: string, data: NewInquiryInput) {
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, ...data } : i));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, ...data } : null);
    setEditTarget(null);
  }
  function updateStatus(id: string, status: Status) {
    setInquiries(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
  }
  function deleteInquiry(id: string) {
    setInquiries(prev => prev.filter(i => i.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleteTarget(null);
  }

  /* Derived */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter(i => {
      if (chanFilter !== "All" && i.channel !== chanFilter) return false;
      if (statFilter !== "All" && i.status  !== statFilter) return false;
      if (q && !i.name.toLowerCase().includes(q) &&
               !i.subject.toLowerCase().includes(q) &&
               !i.contact.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [inquiries, chanFilter, statFilter, search]);

  const counts = useMemo(() => ({
    total:      inquiries.length,
    new:        inquiries.filter(i => i.status === "New").length,
    inProgress: inquiries.filter(i => i.status === "In Progress").length,
    resolved:   inquiries.filter(i => i.status === "Resolved").length,
  }), [inquiries]);

  const activeFilters = (chanFilter !== "All" ? 1 : 0) + (statFilter !== "All" ? 1 : 0);

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">

      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-wide text-white">Enquiries</h1>
          <p className="mt-1 text-sm text-white/45">
            {filtered.length} of {inquiries.length} enquir{inquiries.length !== 1 ? "ies" : "y"}
          </p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setFormOpen(true); }}
          className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink shadow-glow-accent transition-colors hover:bg-accent-glow"
        >
          <Plus size={16} /> Add Enquiry
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total",       value: counts.total,      icon: Inbox,       cls: "text-white",       bg: "bg-white/5     border-white/10" },
          { label: "New",         value: counts.new,        icon: Clock,       cls: "text-accent",      bg: "bg-accent/10   border-accent/20" },
          { label: "In Progress", value: counts.inProgress, icon: Clock,       cls: "text-amber-400",   bg: "bg-amber-400/10 border-amber-400/20" },
          { label: "Resolved",    value: counts.resolved,   icon: CheckCircle2,cls: "text-secondary",   bg: "bg-secondary/10 border-secondary/20" },
        ].map(({ label, value, icon: Icon, cls, bg }) => (
          <div key={label} className="bg-card rounded-xl border border-line p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-body font-medium text-white/40 uppercase tracking-wider">{label}</span>
              <span className={`w-8 h-8 rounded-lg ${bg} ${cls} flex items-center justify-center border shrink-0`}>
                <Icon size={14} />
              </span>
            </div>
            <p className={`font-display text-3xl tracking-wide ${cls}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search name, subject, contact…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-card border border-line rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-accent/50 transition-colors font-body"
          />
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setFilterOpen(o => !o)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-body font-medium transition-colors ${
            activeFilters > 0
              ? "border-accent/40 text-accent bg-accent/5"
              : "border-line text-white/55 hover:text-white hover:border-white/25"
          }`}
        >
          <Filter size={14} />
          Filters
          {activeFilters > 0 && (
            <span className="ml-0.5 w-4 h-4 rounded-full bg-accent text-ink text-[10px] font-bold flex items-center justify-center">{activeFilters}</span>
          )}
          <ChevronDown size={13} className={`transition-transform ${filterOpen ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Filter panel */}
      {filterOpen && (
        <div className="bg-card border border-line rounded-xl p-4 flex flex-wrap gap-6">
          {/* Channel */}
          <div>
            <p className="text-[10px] font-body font-medium text-white/35 uppercase tracking-widest mb-2">Channel</p>
            <div className="flex gap-2 flex-wrap">
              {(["All", ...ALL_CHANNELS] as const).map(ch => (
                <button
                  key={ch}
                  onClick={() => setChanFilter(ch)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all border ${
                    chanFilter === ch
                      ? "bg-accent text-ink border-accent"
                      : "bg-ink border-line text-white/55 hover:text-white hover:border-white/25"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
          {/* Status */}
          <div>
            <p className="text-[10px] font-body font-medium text-white/35 uppercase tracking-widest mb-2">Status</p>
            <div className="flex gap-2 flex-wrap">
              {(["All", ...ALL_STATUSES] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setStatFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all border ${
                    statFilter === st
                      ? "bg-white/10 text-white border-white/25"
                      : "bg-ink border-line text-white/55 hover:text-white hover:border-white/25"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          {/* Clear */}
          {activeFilters > 0 && (
            <div className="flex items-end">
              <button
                onClick={() => { setChanFilter("All"); setStatFilter("All"); }}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-body transition-colors"
              >
                <XCircle size={12} /> Clear filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-white/25">
          <Inbox size={36} strokeWidth={1.25} />
          <p className="text-sm font-body">No enquiries found.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map(inq => {
            const ChanIcon = CHANNEL_ICON[inq.channel];
            const StatIcon = STATUS_ICON[inq.status];
            return (
              <div
                key={inq.id}
                onClick={() => setSelected(inq)}
                className="bg-card border border-line rounded-xl p-4 cursor-pointer hover:border-white/15 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <Avatar name={inq.name} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-body font-semibold text-white truncate group-hover:text-accent transition-colors">
                        {inq.subject}
                      </p>
                    </div>
                    <p className="text-white/45 text-xs font-body">{inq.name} · {inq.contact}</p>
                    <p className="text-white/30 text-xs font-body mt-1 line-clamp-1">{inq.message}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${CHANNEL_STYLE[inq.channel]}`}>
                      <ChanIcon size={10} /> {inq.channel}
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${STATUS_STYLE[inq.status]}`}>
                      <StatIcon size={10} /> {inq.status}
                    </span>
                    <span className="text-white/25 text-[10px] font-body">{fmtDate(inq.date)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail slide-over */}
      {selected && (
        <DetailPanel
          inquiry={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={updateStatus}
          onEdit={() => { setEditTarget(selected); setSelected(null); }}
          onDelete={() => { setDeleteTarget(selected); setSelected(null); }}
        />
      )}

      {/* Add form */}
      {formOpen && !editTarget && (
        <InquiryForm onClose={() => setFormOpen(false)} onSubmit={addInquiry} />
      )}

      {/* Edit form */}
      {editTarget && (
        <InquiryForm
          initial={editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={data => updateInquiry(editTarget.id, data)}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-ink-raised border border-line rounded-2xl w-full max-w-sm p-6 shadow-premium space-y-4 animate-fade-up">
            <div className="w-10 h-10 rounded-xl bg-red-400/10 border border-red-400/20 flex items-center justify-center mx-auto">
              <XCircle size={20} className="text-red-400" />
            </div>
            <div className="text-center">
              <h3 className="text-white font-body font-semibold">Delete Enquiry</h3>
              <p className="text-white/45 text-sm font-body mt-1">
                Remove <span className="text-white">{deleteTarget.name}</span>'s enquiry permanently?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-lg border border-line text-white/55 hover:text-white hover:border-white/25 text-sm font-body transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteInquiry(deleteTarget.id)}
                className="flex-1 py-2.5 rounded-lg bg-red-500 hover:bg-red-400 text-white text-sm font-body font-semibold transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
