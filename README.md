# IronWill Fitness Club — Gym Management ERP

Frontend scaffold: **React + TypeScript + Vite + Tailwind CSS**

> See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full application flow,
> role model, and approval workflow. This is the architecture layer only —
> pages are intentionally left as placeholders (`return null;`); UI/content
> is implemented in a later pass, starting with the Home Page.

## Getting started

```bash
npm install
npm run dev
```

## Roles & approval at a glance

- **Admin** — instant access on signup.
- **Trainer** / **Member** — signup sets `accountStatus: "Pending"`; an
  Admin must approve them (via `/admin/approvals`) before they can reach
  their dashboard. See `ARCHITECTURE.md` §2–3 for the full model.

## Folder structure

```
src/
 ├── assets/             Static images, icons, logo
 ├── components/
 │    ├── common/
 │    │    └── guards/   RequireAuth / RequireRole (route protection — design only so far)
 │    ├── layout/        Shell pieces: Sidebar, TopBar, DashboardLayout
 │    ├── ui/            Design-system primitives (Button, Input, Modal, ...)
 │    ├── home/          Components scoped to the public Home page
 │    ├── auth/          Components scoped to Login/Register/PendingApproval
 │    └── dashboard/     Components scoped to dashboards, split by role
 │         ├── admin/
 │         ├── trainer/
 │         ├── member/
 │         └── approvals/
 │
 ├── pages/              One folder per route; each exports a default page
 │    ├── Home/
 │    ├── Auth/          LoginPage, RegisterPage, PendingApprovalPage
 │    ├── Dashboard/
 │    │    ├── Admin/    AdminDashboardPage, Approvals/ApprovalsPage
 │    │    ├── Trainer/  TrainerDashboardPage
 │    │    └── Member/   MemberDashboardPage
 │    ├── Members/  Trainers/  Plans/  Payments/  Attendance/
 │    ├── Analytics/  Notifications/  Settings/
 │
 ├── hooks/              Custom React hooks
 ├── services/           One module per domain (see services/index.ts)
 ├── context/            React Context providers (AppContext, AuthContext)
 ├── routes/             Role-namespaced route constants + <AppRoutes />
 ├── types/              Shared TypeScript domain types (Member, Payment, ApprovalRequest, ...)
 ├── utils/              Pure helper functions
 ├── styles/             Global stylesheet (Tailwind layers, resets)
 └── data/               Static/seed/mock data modules
```

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for the full flow, role
matrix, and approval workflow this structure implements.

## Path aliases

Configured in both `tsconfig.json` and `vite.config.ts`:

| Alias          | Resolves to        |
|----------------|---------------------|
| `@/*`          | `src/*`             |
| `@assets/*`    | `src/assets/*`      |
| `@components/*`| `src/components/*`  |
| `@pages/*`     | `src/pages/*`       |
| `@hooks/*`     | `src/hooks/*`       |
| `@services/*`  | `src/services/*`    |
| `@context/*`   | `src/context/*`     |
| `@routes/*`    | `src/routes/*`      |
| `@types/*`     | `src/types/*`       |
| `@utils/*`     | `src/utils/*`       |
| `@styles/*`    | `src/styles/*`      |
| `@data/*`      | `src/data/*`        |

## Domain model

`src/types/` mirrors the data model from the original prototype
(`ironwill-gym-erp.jsx`) plus the role/approval layer added on top:
`Member`, `AttendanceRecord`, `Payment`, `MembershipPlan`, `StaffMember`,
`AppNotification`, `AuthUser`, `ApprovalRequest`, plus the shared enums
(`PLAN_TYPE`, `MEMBER_STATUS`, `PAYMENT_STATUS`, `GENDER`, `STAFF_ROLE`,
`ACCOUNT_STATUS`). `AccountStatus` (Pending/Trial/Approved/Rejected/
Suspended) is the approval gate and is intentionally separate from the
existing business-level `status` fields — see ARCHITECTURE.md §2.

## Routing

`src/routes/paths.ts` centralizes role-namespaced route strings
(`/admin/*`, `/trainer/*`, `/member/*`) plus `DASHBOARD_ROUTE_BY_ROLE` for
post-login redirects. `src/routes/AppRoutes.tsx` wires them to page
components via `react-router-dom`. Route guarding (`RequireAuth` /
`RequireRole`, including the accountStatus check for Trainer/Member) is
designed in ARCHITECTURE.md §5 but not yet implemented — it will wrap
each branch once the Auth feature is built.

## State

`src/context/AppContext.tsx` (now including `approvalRequests`) and
`AuthContext.tsx` (now including `isApproved`) define the shape of
global state (data + auth) without business logic. `AppProviders.tsx` is
the single composition point where provider implementations will be
wired in once each feature is built — keeping `App.tsx` thin.

## Note

No PDF with extended architecture/business requirements was found in this
project's uploads. This scaffold follows the folder structure and stack
specified in the request, and borrows domain types/route names from the
uploaded prototype. If a spec PDF exists, share it so the structure above
can be reconciled against it.
