import type { AttendanceRecord } from "@apptypes/attendance";
import { apiGet, apiPost, apiPatch, apiDelete } from "./apiClient";

export interface AttendanceStats {
  todayCount: number;
  currentlyIn: number;
  totalAllTime: number;
}

export async function fetchAttendance(params?: {
  memberId?: string;
  date?: string;
  status?: string;
  limit?: number;
}): Promise<AttendanceRecord[]> {
  const qs = params
    ? "?" + new URLSearchParams(
        Object.entries(params)
          .filter(([, v]) => v !== undefined && v !== null)
          .map(([k, v]) => [k, String(v)])
      ).toString()
    : "";
  return apiGet<AttendanceRecord[]>(`/attendance${qs}`);
}

export async function checkIn(memberId: string, memberName: string): Promise<AttendanceRecord> {
  return apiPost<AttendanceRecord>("/attendance/checkin", { memberId, memberName });
}

export async function checkOut(recordId: string): Promise<AttendanceRecord> {
  return apiPatch<AttendanceRecord>(`/attendance/${recordId}/checkout`);
}

export async function createAttendanceRecord(data: {
  memberId: string;
  memberName?: string;
  checkIn: string;
  checkOut?: string | null;
  date: string;
  status?: string;
}): Promise<AttendanceRecord> {
  return apiPost<AttendanceRecord>("/attendance", data);
}

export async function deleteAttendanceRecord(id: string): Promise<void> {
  return apiDelete(`/attendance/${id}`);
}

export async function fetchAttendanceStats(): Promise<AttendanceStats> {
  return apiGet<AttendanceStats>("/attendance/stats");
}
