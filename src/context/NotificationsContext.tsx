import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import type { ReactNode } from "react";
import type { AppNotification, NotificationCategory, NotificationVariant } from "@apptypes/notification";
import {
  fetchNotifications,
  createNotification as createApi,
  markReadApi,
  markAllReadApi,
  deleteNotificationApi,
  clearAllApi,
} from "@services/notificationsService";
import type { CreateNotificationInput } from "@services/notificationsService";

export type { CreateNotificationInput };

interface AddInput {
  message: string;
  variant: NotificationVariant;
  category: NotificationCategory;
  memberId?: string;
  memberName?: string;
}

interface NotificationsContextValue {
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  reload: () => Promise<void>;
  addNotification: (input: AddInput) => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  // Prevent double-fetch on StrictMode double-mount
  const fetchedRef = useRef(false);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Silently fail — notifications are non-critical; app still works
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    reload();
    // Poll every 60s so new server-generated notifications appear
    const interval = setInterval(reload, 60_000);
    return () => clearInterval(interval);
  }, [reload]);

  const addNotification = useCallback(async (input: AddInput) => {
    try {
      const created = await createApi(input as CreateNotificationInput);
      setNotifications((prev) => [created, ...prev].slice(0, 100));
      setUnreadCount((c) => c + 1);
    } catch {
      // Non-fatal
    }
  }, []);

  const markRead = useCallback(async (id: string) => {
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await markReadApi(id);
    } catch {
      // Rollback on failure
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: false } : n))
      );
      setUnreadCount((c) => c + 1);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await markAllReadApi();
    } catch {
      reload();
    }
  }, [reload]);

  const deleteNotification = useCallback(async (id: string) => {
    const removed = notifications.find((n) => n.id === id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (removed && !removed.read) setUnreadCount((c) => Math.max(0, c - 1));
    try {
      await deleteNotificationApi(id);
    } catch {
      reload();
    }
  }, [notifications, reload]);

  const clearAll = useCallback(async () => {
    setNotifications([]);
    setUnreadCount(0);
    try {
      await clearAllApi();
    } catch {
      reload();
    }
  }, [reload]);

  const value = useMemo(() => ({
    notifications, unreadCount, loading,
    reload, addNotification, markRead, markAllRead, deleteNotification, clearAll,
  }), [notifications, unreadCount, loading, reload, addNotification, markRead, markAllRead, deleteNotification, clearAll]);

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
