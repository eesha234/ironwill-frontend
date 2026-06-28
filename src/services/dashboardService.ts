import type { Member } from "@apptypes/index";
import type { Payment } from "@apptypes/payment";
import type { AttendanceRecord } from "@apptypes/attendance";
import { apiGet } from "./apiClient";

export interface DashboardStats {
  members: { total: number; active: number; expired: number; trial: number };
  trainers: { total: number; active: number };
  payments: {
    totalRevenue: number;
    monthlyRevenue: number;
    todayRevenue: number;
    pendingCount: number;
    overdueCount: number;
  };
  attendance: { todayCount: number; currentlyIn: number };
}

export interface DashboardRecent {
  recentMembers: Member[];
  recentPayments: Payment[];
  todayAttendance: AttendanceRecord[];
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  return apiGet<DashboardStats>("/dashboard/stats");
}

export async function fetchDashboardRecent(): Promise<DashboardRecent> {
  return apiGet<DashboardRecent>("/dashboard/recent");
}
