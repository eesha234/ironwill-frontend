/**
 * Temporary frontend-only gate for Admin signup.
 *
 * NOTE: This is a stopgap until the backend is connected. A code baked
 * into client-side JS can always be read via devtools, so this only
 * blocks casual/accidental admin signups — it is NOT real security.
 * Once the backend exists, move this check server-side (env var,
 * never shipped to the client) or replace with an invite-link flow.
 */
export const ADMIN_ACCESS_CODE = "IRONWILL-ADMIN-2026";
