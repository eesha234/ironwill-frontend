/**
 * apiClient — thin wrapper around fetch that:
 *  - Adds Bearer token from the in-memory store in authService
 *  - Silently refreshes on 401 (delegates to authService)
 *  - Returns body.data or throws AuthError / ApiError
 */

import { getAccessToken } from "./authService";

const BASE = import.meta.env.VITE_API_URL || "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: "include",
    headers,
  });

  // Handle 401 with silent refresh
  if (res.status === 401 && retry) {
    const { restoreSession } = await import("./authService");
    const refreshed = await restoreSession();
    if (refreshed) {
      return apiFetch<T>(path, options, false);
    }
    throw new ApiError("Session expired. Please log in again.", 401, "SESSION_EXPIRED");
  }

  const body = await res.json();

  if (!body.success) {
    throw new ApiError(
      body.error?.message ?? "Something went wrong.",
      res.status,
      body.error?.code
    );
  }

  return body.data as T;
}

export function apiGet<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: "GET" });
}

export function apiPost<T>(path: string, data?: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "POST", body: data ? JSON.stringify(data) : undefined });
}

export function apiPut<T>(path: string, data: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "PUT", body: JSON.stringify(data) });
}

export function apiPatch<T>(path: string, data?: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "PATCH", body: data ? JSON.stringify(data) : undefined });
}

export function apiDelete<T>(path: string): Promise<T> {
  return apiFetch<T>(path, { method: "DELETE" });
}
