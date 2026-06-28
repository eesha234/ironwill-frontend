import type { AccountStatus, Gender, MemberStatus } from "./enums";

export interface Member {
  id: string;
  // ── Personal Information ──────────────────────────────────
  photo: string | null;
  name: string;
  phone: string;
  altPhone: string;
  email: string;
  address: string;
  dateOfBirth: string; // ISO date e.g. "1995-03-15"
  gender: Gender;
  emergencyContact: string; // name + phone, free text

  // ── Membership Details ────────────────────────────────────
  joinDate: string; // ISO date — set on creation
  planId: string | null;
  planType: string; // display name snapshot at enrolment
  trainerId: string | null; // references StaffMember.id
  trainerName: string; // display name snapshot
  membershipStart: string; // ISO date
  membershipEnd: string; // ISO date

  // ── Payment Details ───────────────────────────────────────
  totalFees: number;
  amountPaid: number;
  // balance is derived: totalFees - amountPaid
  paymentMode: "Cash" | "UPI" | "Card" | "Bank Transfer" | "Other" | "";

  // ── Additional Details ────────────────────────────────────
  personalTrainingEnrolled: boolean;
  medicalNotes: string;
  biometricId: string; // placeholder
  deviceUserId: string; // placeholder
  notes: string;

  // ── Status ───────────────────────────────────────────────
  status: MemberStatus;
  accountStatus: AccountStatus;

  // ── Legacy / kept for backward compat with seed data ─────
  age: number;
  weight: number;
  height: number;
  goal: string;
  /** @deprecated use trainerId + trainerName */
  trainer: string;
  /** @deprecated use amountPaid */
  paidAmount: number;
  dueDate: string;
}

export type NewMemberInput = Omit<Member, "id" | "joinDate">;
