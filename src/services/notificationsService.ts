import type { AppNotification, NotificationCategory, NotificationVariant } from "@apptypes/notification";
import { apiGet, apiPost, apiPatch, apiDelete } from "./apiClient";

export interface NotificationsResponse {
  notifications: AppNotification[];
  unreadCount: number;
}

export interface CreateNotificationInput {
  message: string;
  variant: NotificationVariant;
  category: NotificationCategory;
  memberId?: string;
  memberName?: string;
  /** target a specific user */
  userId?: string;
  /** broadcast to a role — "Admin" | "Trainer" | "Member" */
  roleAudience?: string;
}

export function fetchNotifications(unreadOnly = false): Promise<NotificationsResponse> {
  return apiGet<NotificationsResponse>(`/notifications${unreadOnly ? "?unread=true" : ""}`);
}

export function createNotification(input: CreateNotificationInput): Promise<AppNotification> {
  return apiPost<AppNotification>("/notifications", input);
}

export function markReadApi(id: string): Promise<AppNotification> {
  return apiPatch<AppNotification>(`/notifications/${id}/read`);
}

export function markAllReadApi(): Promise<{ ok: boolean }> {
  return apiPatch<{ ok: boolean }>("/notifications/read-all");
}

export function deleteNotificationApi(id: string): Promise<{ id: string }> {
  return apiDelete<{ id: string }>(`/notifications/${id}`);
}

export function clearAllApi(): Promise<{ ok: boolean }> {
  return apiDelete<{ ok: boolean }>("/notifications");
}
