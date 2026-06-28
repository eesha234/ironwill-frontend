export type AttendanceStatus = "Present" | "Late" | "Absent";

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  checkIn: string;       // ISO datetime
  checkOut: string | null; // ISO datetime
  duration: number | null; // minutes
  date: string;          // ISO date YYYY-MM-DD
  status: AttendanceStatus;
}
