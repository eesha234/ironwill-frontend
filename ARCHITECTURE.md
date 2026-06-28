# IronWill Fitness Club — Application Architecture

Status: **Architecture finalized — no feature implementation yet.**
This document is the source of truth for flow, roles, and data shape
before any page/component logic is written.

---

## 1. Application flow

```
Visitor
  │
  ▼
Home Page (public)
  │
  ▼
"Get Started"
  │
  ▼
┌─────────────────────────────┐
│        Login / Signup        │
└─────────────────────────────┘
        │
        ├─ Login → read existing account's role + accountStatus
        │
        └─ Signup → STEP 1: choose role (Admin / Trainer / Member)
                     STEP 2: role-specific fields
                     │
                     ▼
              Account created
                     │
        ┌────────────┼────────────────────┐
        ▼            ▼                    ▼
     Admin        Trainer              Member
   accountStatus  accountStatus        accountStatus
   = Approved     = Pending            = Pending
   (instant)      (needs approval)     (needs approval)
        │            │                    │
        ▼            ▼                    ▼
        │      ┌─────────────────────────────────┐
        │      │  Awaiting Admin decision          │
        │      │  (PendingApprovalPage on login)   │
        │      └─────────────────────────────────┘
        │            │ Admin approves            │ Admin approves
        │            ▼                            ▼
        ▼      Trainer Dashboard            Member Dashboard
  Admin Dashboard
```

Role is never a page the user manually navigates to — it's decided once
(at signup, as a step) and then read from the account on every login.
"Role Detection" = reading `accountStatus` + `role` off the authenticated
user and redirecting; it is not a UI screen, except for the
Pending/Rejected/Suspended states, which get an explicit holding screen
(`PendingApprovalPage`) instead of a broken or empty dashboard.

---

## 2. Roles and activation rules

| Role | Activation | Gate |
|---|---|---|
| **Admin** | Instant, on signup | None — Admin is the tenant owner; nothing exists above them to approve it |
| **Trainer** | Requires Admin approval | `accountStatus` starts `Pending`; dashboard unreachable until `Approved` |
| **Member** | Requires Admin approval | `accountStatus` starts `Pending` (or `Trial`, if Admin has trial access enabled); dashboard unreachable until `Approved`/`Trial` |

### Account status values (`AccountStatus`)
Defined once, shared by Trainer and Member accounts — Admin accounts are
never gated by this:

- `Pending` — submitted signup, awaiting Admin review
- `Trial` — optional, Admin-enabled temporary access before full approval
- `Approved` — full dashboard access granted
- `Rejected` — signup denied, no access
- `Suspended` — was approved, access later revoked

This is intentionally **separate** from the existing business-level
`status` fields:
- `Member.status` (`Active | Expired | Suspended | Trial`) — membership/
  subscription state, meaningful only *after* the account is approved.
- `StaffMember.status` (`Active | Inactive`) — employment state.

Mixing these would conflate "can this person log in at all" with
"is their membership/employment currently active," which are genuinely
different questions an Admin needs to answer independently.

---

## 3. The Approvals module (Admin Dashboard)

Lives at `/admin/approvals`, backed by `ApprovalRequest[]` — one record
per Trainer/Member signup decision. This is the audit trail and
actionable queue sitting on top of `accountStatus`; approving a request
here is what flips the corresponding `Member`/`StaffMember.accountStatus`.

**Admin can:**
- View pending Trainer requests
- View pending Member requests
- Approve → sets `accountStatus = "Approved"`, user can now log in to their dashboard
- Reject → sets `accountStatus = "Rejected"`, with optional notes
- Suspend → revokes access for a previously approved account
- View approval history (every request, with `reviewedAt`/`reviewedBy`/`notes`, regardless of current status)

This module reads/writes the *same* Member/Trainer records used
elsewhere in the Admin Dashboard — it is not a separate data island.

---

## 4. Why modules are connected, not isolated

Each domain (Members, Trainers, Plans, Payments, Attendance, Analytics,
Notifications, Settings, Approvals) is **one service + one set of types**,
consumed by multiple role-views with role-conditional rendering —
not duplicated per role.

| Module | Admin sees | Trainer sees | Member sees |
|---|---|---|---|
| Approvals | Full queue + history (Trainer & Member) | — | — |
| Members | All members, full CRUD | Their assigned members | — |
| Trainers | All trainers, full CRUD | Own profile/schedule | List of trainers (read-only) |
| Plans | Manage all plans | Read-only | Own plan + browse/upgrade |
| Payments | All transactions, collect payment | Own sessions/commission (if applicable) | Own payment history + pay |
| Attendance | All check-ins, manage biometric | Mark/view assigned members' attendance | Own check-in/out, history |
| Analytics | Gym-wide KPIs | Own clients' performance | Own progress |
| Notifications | Send + receive | Receive (+ send to own members) | Receive |
| Settings | Gym-wide config, staff management | Personal settings | Personal settings |

**Cross-module links:**
- Payment → Member + Plan (deep-links, not a standalone record)
- Attendance → Member (and indirectly their Trainer)
- Analytics → aggregates Members + Payments + Attendance (no data of its own)
- Notifications → triggered as side-effects of events in other modules (new signup, payment overdue, plan expiring, **approval decision**)
- Trainers ↔ Members (assigned clients), ↔ Attendance (who they trained), ↔ Analytics (performance)
- **Approvals ↔ Members/Trainers** (drives `accountStatus` on those same records) and → Notifications (approve/reject should notify the applicant)
- Settings underlies everyone (role permissions, plan templates, **trial-access toggle**)

Build/dependency order: **Auth + Role + Approvals → Members + Plans
(core entities) → Attendance + Payments (depend on Members/Plans) →
Trainers → Analytics + Notifications (aggregate/react to everything
above) → Settings.**

---

## 5. Route guarding (design, not yet implemented)

Two checks apply to every route under `/admin`, `/trainer`, `/member`,
in this order:

1. **`RequireAuth`** — is there a logged-in user at all? If not → `/auth/login`.
2. **`RequireRole`** — does `user.role` match this branch?
   - If role mismatches the branch → redirect to that user's *own*
     dashboard (via `DASHBOARD_ROUTE_BY_ROLE`), not a generic error.
   - If role is Trainer/Member and `accountStatus` is not
     `Approved`/`Trial` → redirect to `/auth/pending-approval`.
   - Admin skips the `accountStatus` check entirely.

Guard components will live in `src/components/common/guards/` and wrap
each route branch in `AppRoutes.tsx`. The route table is already
structured with that wrapping point in mind (see code comments) — only
the guard logic itself remains to be written, intentionally, once we
build the Auth feature.

---

## 6. Updated folder structure

```
src/
 ├── pages/
 │    ├── Home/
 │    ├── Auth/
 │    │    ├── LoginPage
 │    │    ├── RegisterPage        (role picker + role-specific fields)
 │    │    └── PendingApprovalPage (Pending/Rejected/Suspended holding screen)
 │    ├── Dashboard/
 │    │    ├── Admin/
 │    │    │    ├── AdminDashboardPage
 │    │    │    └── Approvals/
 │    │    │         └── ApprovalsPage
 │    │    ├── Trainer/
 │    │    │    └── TrainerDashboardPage
 │    │    └── Member/
 │    │         └── MemberDashboardPage
 │    ├── Members/  Trainers/  Plans/  Payments/  Attendance/
 │    ├── Analytics/  Notifications/  Settings/
 │
 ├── components/
 │    ├── common/
 │    │    └── guards/         RequireAuth, RequireRole (not yet implemented)
 │    ├── layout/               Sidebar, TopBar, DashboardLayout
 │    ├── ui/
 │    ├── home/
 │    ├── auth/
 │    └── dashboard/
 │         ├── admin/
 │         ├── trainer/
 │         ├── member/
 │         └── approvals/
 │
 ├── context/
 │    ├── AuthContext     user, isAuthenticated, isApproved
 │    └── AppContext      members, attendance, payments, plans, staff,
 │                         notifications, approvalRequests
 │
 ├── routes/
 │    ├── paths.ts                 role-namespaced route constants
 │    ├── AppRoutes.tsx             route table (guard wrapping pending)
 │    └── (DASHBOARD_ROUTE_BY_ROLE  role → landing route map)
 │
 ├── services/    one module per domain (see services/index.ts), incl. approvalsService
 ├── types/       includes new approval.ts + AccountStatus enum
 ├── hooks/  utils/  styles/  data/  assets/
```

---

## 7. Updated data models (implemented)

- **`AccountStatus`** enum (new) — `Pending | Trial | Approved | Rejected | Suspended`
- **`AuthUser`** — now has `role: "Admin" | "Trainer" | "Member"` and `accountStatus: AccountStatus`; added `SignupPayload` (role-aware, single shape)
- **`Member`** — added `accountStatus: AccountStatus`, distinct from existing `status: MemberStatus`
- **`StaffMember`** — added `accountStatus: AccountStatus`, distinct from existing employment `status`
- **`ApprovalRequest`** (new) — queue/history record: applicant, role, status, requestedAt, reviewedAt, reviewedBy, notes
- **`ApprovalDecisionInput`** (new) — shape of an Admin's Approve/Reject/Suspend action
- **`AppContextValue`** — added `approvalRequests: ApprovalRequest[]`
- **`AuthContextValue`** — added `isApproved` derived flag

---

## 8. Open items deferred intentionally

These are real decisions but don't block starting the Home Page — flagged
so we come back to them when we reach the relevant module:

- Whether "Trial" auto-expires into "Pending" or "Rejected" after N days (Settings-level config)
- Whether a Trainer can be assigned members while still `Pending` (recommended: no — assignment should require `Approved`)
- Notification copy/triggers for approval decisions (handled when Notifications is built)

---

**Next step (per your instruction): build the Home Page.**
