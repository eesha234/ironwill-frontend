import { createContext, useContext } from "react";
import type {
  Member,
  AttendanceRecord,
  Payment,
  MembershipPlan,
  StaffMember,
  AppNotification,
  ApprovalRequest,
} from "@apptypes/index";

export interface AppContextValue {
  members: Member[];
  attendance: AttendanceRecord[];
  payments: Payment[];
  plans: MembershipPlan[];
  staff: StaffMember[];
  notifications: AppNotification[];
  /** Queue + history backing the Admin Dashboard's Approvals module. */
  approvalRequests: ApprovalRequest[];
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within an AppProviders tree");
  }
  return ctx;
}
