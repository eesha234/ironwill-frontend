/**
 * useAutoNotifications
 * ─────────────────────────────────────────────────────────────────────────────
 * Watches members and fires server-persisted notifications for:
 *   - Membership expiring soon (≤7 days)
 *   - Membership already expired
 *   - Pending payment balance on active members
 *
 * Runs once per session (sessionStorage flag) so we don't spam the API on
 * every re-render. The NotificationsContext will poll the server every 60s
 * so any newly created notifications appear automatically.
 */
import { useEffect, useRef } from "react";
import { useMembers } from "@context/MembersContext";
import { useNotifications } from "@context/NotificationsContext";

const SEED_KEY = "ironwill.notif_seeded.v2";

export function useAutoNotifications() {
  const { members } = useMembers();
  const { addNotification } = useNotifications();
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current || members.length === 0) return;
    if (sessionStorage.getItem(SEED_KEY)) { seeded.current = true; return; }

    const today = new Date();

    const promises = members.flatMap((m) => {
      const tasks: Promise<void>[] = [];
      const end = new Date(m.membershipEnd);
      const daysLeft = Math.ceil((end.getTime() - today.getTime()) / 86400000);

      if (daysLeft < 0) {
        tasks.push(addNotification({
          message: `${m.name}'s membership expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? "s" : ""} ago`,
          variant: "error",
          category: "membership_expired",
          memberId: m.id,
          memberName: m.name,
        }));
      } else if (daysLeft <= 7) {
        tasks.push(addNotification({
          message: `${m.name}'s membership expires in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}`,
          variant: "warning",
          category: "membership_expiring",
          memberId: m.id,
          memberName: m.name,
        }));
      }

      const balance = m.totalFees - m.amountPaid;
      if (balance > 0 && m.status === "Active") {
        tasks.push(addNotification({
          message: `₹${balance.toLocaleString("en-IN")} pending from ${m.name}`,
          variant: "warning",
          category: "payment_pending",
          memberId: m.id,
          memberName: m.name,
        }));
      }

      return tasks;
    });

    Promise.allSettled(promises).then(() => {
      sessionStorage.setItem(SEED_KEY, "1");
      seeded.current = true;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members]);
}
