import type { AccountStatus, StaffRole } from "./enums";

export interface StaffMember {
  id: string;
  /** Data URL (base64) of the uploaded profile photo, or null if none set. */
  photo: string | null;
  name: string;
  role: StaffRole;
  phone: string;
  email: string;
  shift: "Morning" | "Evening" | "Full Day";
  salary: number;
  /** Years of training experience. */
  experience: number;
  /** Area(s) of specialization, e.g. "Strength Training, Yoga". */
  specialization: string;
  notes: string;
  joinDate: string; // ISO date
  /** Employment status — Active/Inactive (e.g. resigned, on leave). */
  status: "Active" | "Inactive";
  /**
   * Approval gate for Trainer Dashboard access. New self-service Trainer
   * signups start "Pending" and require Admin approval (see
   * src/types/approval.ts) before they can log in to the dashboard,
   * regardless of employment `status` above.
   */
  accountStatus: AccountStatus;
}

export type NewStaffInput = Omit<StaffMember, "id" | "joinDate">;
