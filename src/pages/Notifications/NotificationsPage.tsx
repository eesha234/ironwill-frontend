import { Bell, CheckCheck, Trash2, X, Info, AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";
import { useNotifications } from "@context/NotificationsContext";

const VARIANT_STYLE: Record<string, { icon: typeof Bell; cls: string }> = {
  success: { icon: CheckCircle2, cls: "text-secondary bg-secondary/10 border-secondary/20" },
  warning: { icon: AlertTriangle, cls: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  error:   { icon: AlertCircle,  cls: "text-red-400 bg-red-400/10 border-red-400/20" },
  info:    { icon: Info,         cls: "text-accent bg-accent/10 border-accent/20" },
};

const CAT_LABEL: Record<string, string> = {
  approval_approved: "Approval Granted",
  approval_rejected: "Approval Rejected",
  general:           "General",
  membership_expiring: "Membership Expiring",
  membership_expired:  "Membership Expired",
  payment_pending:     "Payment Pending",
  payment_success:     "Payment Success",
  new_member:          "New Member",
};

function fmtTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead, deleteNotification, clearAll } = useNotifications();

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-wide text-white">Notifications</h1>
          <p className="text-sm text-white/40 mt-0.5">{unreadCount} unread · {notifications.length} total</p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1.5 px-3 py-2 bg-card border border-line rounded-lg text-sm text-white/60 hover:text-white hover:border-white/15 transition-colors">
              <CheckCheck size={14} /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button onClick={clearAll} className="flex items-center gap-1.5 px-3 py-2 bg-card border border-red-400/20 rounded-lg text-sm text-red-400/70 hover:text-red-400 hover:border-red-400/40 transition-colors">
              <Trash2 size={14} /> Clear all
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-card border border-line rounded-xl py-20 flex flex-col items-center gap-3">
          <Bell size={40} className="text-white/15" />
          <p className="text-white/40 text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => {
            const { icon: Icon, cls } = VARIANT_STYLE[n.variant] ?? VARIANT_STYLE.info;
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`flex items-start gap-4 p-4 rounded-xl border bg-card cursor-pointer transition-all hover:border-white/10 ${n.read ? "border-line opacity-60" : "border-line/80 shadow-sm"}`}
              >
                {!n.read && <span className="mt-1.5 shrink-0 w-2 h-2 rounded-full bg-accent" />}
                {n.read && <span className="mt-1.5 shrink-0 w-2 h-2" />}
                <span className={`shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center ${cls}`}>
                  <Icon size={14} />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white">{n.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-white/30">{CAT_LABEL[n.category] ?? n.category}</span>
                    <span className="text-white/20">·</span>
                    <span className="text-xs text-white/30">{fmtTime(n.createdAt)}</span>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteNotification(n.id); }}
                  className="shrink-0 p-1 rounded text-white/20 hover:text-white/60 hover:bg-white/5 transition-colors"
                >
                  <X size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
