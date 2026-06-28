/**
 * authService — real HTTP calls to the IronWill backend API.
 *
 * Strategy:
 *   - accessToken is stored in module-level memory only (never localStorage).
 *     On page refresh it is obtained via the /refresh endpoint which reads
 *     the httpOnly cookie the backend sets — this is the standard silent-refresh pattern.
 *   - The session user (public profile) is cached in sessionStorage so the
 *     UI can restore itself synchronously on first render while the refresh
 *     call is in-flight.
 *   - AuthContext shapes are unchanged — call-sites never need to know about
 *     this implementation.
 */

import type { AccountStatus, AuthUser, LoginCredentials, SignupPayload } from "@apptypes/index"
const BASE = import.meta.env.VITE_API_URL || "/api";
const SESSION_KEY = "ironwill.auth.session.v1";

export class AuthError extends Error {}

// ── In-memory access token ────────────────────────────────────────────────────
let _accessToken: string | null = null;

export function getAccessToken(): string | null {
  return _accessToken;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (_accessToken) {
    headers["Authorization"] = `Bearer ${_accessToken}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    credentials: "include", // send/receive httpOnly cookie
    headers,
  });

  // If 401 and we haven't retried yet, attempt a silent refresh
  if (res.status === 401 && retry) {
    const refreshed = await silentRefresh();
    if (refreshed) {
      return request<T>(path, options, false);
    }
    // Refresh failed — clear session
    clearSession();
    throw new AuthError("Session expired. Please log in again.");
  }

  const body = await res.json();

  if (!body.success) {
    throw new AuthError(body.error?.message ?? "Something went wrong.");
  }

  return body.data as T;
}

function clearSession() {
  _accessToken = null;
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* noop */ }
}

function cacheUser(user: AuthUser) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)); } catch { /* noop */ }
}

// ── Silent refresh (called on 401 or on app boot) ─────────────────────────────

async function silentRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) return false;
    const body = await res.json();
    if (!body.success) return false;
    _accessToken = body.data.accessToken;
    cacheUser(body.data.user);
    return true;
  } catch {
    return false;
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function signUp(payload: SignupPayload): Promise<AuthUser> {
  const data = await request<AuthUser>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data;
}

export async function logIn(credentials: LoginCredentials): Promise<AuthUser> {
  const data = await request<{ accessToken: string; user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  _accessToken = data.accessToken;
  cacheUser(data.user);
  return data.user;
}

export async function logOut(): Promise<void> {
  try {
    await request("/auth/logout", { method: "POST" });
  } finally {
    clearSession();
  }
}

/**
 * Restores the session on app boot.
 * Returns the cached user synchronously from sessionStorage,
 * then kicks off a silent refresh in the background to get a fresh access token.
 * AuthContext calls this in a useEffect — the UI renders immediately from
 * cache while the refresh completes.
 */
export function getSessionUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

/**
 * Called by AuthProvider on mount to silently restore an access token
 * from the httpOnly refresh-token cookie (survives page refresh).
 * Returns the refreshed user or null if no valid session exists.
 */
export async function restoreSession(): Promise<AuthUser | null> {
  const ok = await silentRefresh();
  if (!ok) {
    clearSession();
    return null;
  }
  return getSessionUser();
}

// ── Approvals (called by ApprovalsPage) ───────────────────────────────────────

export interface ApprovalEntry {
  id: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  role: "Trainer" | "Member";
  status: AccountStatus;
  requestedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  photo: string | null;
  phone: string;
  notes: string | null;
}

export async function getAllUsers(): Promise<AuthUser[]> {
  const entries = await request<ApprovalEntry[]>("/approvals");
  // Shape to AuthUser so ApprovalsPage doesn't need changes
  return entries.map((e) => ({
    id: e.applicantId,
    name: e.applicantName,
    email: e.applicantEmail,
    phone: e.phone,
    photo: e.photo,
    role: e.role,
    accountStatus: e.status,
    createdAt: e.requestedAt,
  }));
}

export async function setAccountStatus(
  userId: string,
  status: AccountStatus
): Promise<AuthUser> {
  const decision = status === "Approved" ? "Approved"
    : status === "Rejected" ? "Rejected"
    : "Suspended";

  const data = await request<{ user: AuthUser }>(`/approvals/${userId}/decision`, {
    method: "POST",
    body: JSON.stringify({ decision }),
  });
  return data.user;
}
