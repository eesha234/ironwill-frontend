import type { StaffMember, NewStaffInput, Member } from "@apptypes/index";
import { apiGet, apiPost, apiPut, apiDelete, apiPatch } from "./apiClient";

export interface TrainerStats {
  total: number;
  active: number;
}

export async function fetchTrainers(params?: { status?: string }): Promise<StaffMember[]> {
  const qs = params
    ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString()
    : "";
  return apiGet<StaffMember[]>(`/trainers${qs}`);
}

export async function fetchTrainer(id: string): Promise<StaffMember> {
  return apiGet<StaffMember>(`/trainers/${id}`);
}

export async function fetchMyTrainerProfile(): Promise<StaffMember> {
  return apiGet<StaffMember>("/trainers/me");
}

export async function fetchTrainerMembers(trainerId: string): Promise<Member[]> {
  const id = trainerId === "me" ? "me" : trainerId;
  return apiGet<Member[]>(`/trainers/${id}/members`);
}

export async function createTrainer(data: NewStaffInput): Promise<StaffMember> {
  return apiPost<StaffMember>("/trainers", data);
}

export async function updateTrainer(id: string, data: Partial<NewStaffInput>): Promise<StaffMember> {
  return apiPut<StaffMember>(`/trainers/${id}`, data);
}

export async function toggleTrainerActive(id: string): Promise<StaffMember> {
  return apiPatch<StaffMember>(`/trainers/${id}/toggle-active`);
}

export async function deleteTrainer(id: string): Promise<void> {
  return apiDelete(`/trainers/${id}`);
}

export async function fetchTrainerStats(): Promise<TrainerStats> {
  return apiGet<TrainerStats>("/trainers/stats");
}
