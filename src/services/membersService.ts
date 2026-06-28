import type { Member, NewMemberInput } from "@apptypes/index";
import { apiGet, apiPost, apiPut, apiDelete, apiPatch } from "./apiClient";

export interface MemberStats {
  total: number;
  active: number;
  expired: number;
  trial: number;
}

export async function fetchMembers(params?: { status?: string; trainerId?: string }): Promise<Member[]> {
  const qs = params
    ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString()
    : "";
  return apiGet<Member[]>(`/members${qs}`);
}

export async function fetchMember(id: string): Promise<Member> {
  return apiGet<Member>(`/members/${id}`);
}

export async function createMember(data: NewMemberInput): Promise<Member> {
  return apiPost<Member>("/members", data);
}

export async function updateMember(id: string, data: Partial<NewMemberInput>): Promise<Member> {
  return apiPut<Member>(`/members/${id}`, data);
}

export async function patchMember(id: string, data: Partial<Member>): Promise<Member> {
  return apiPatch<Member>(`/members/${id}`, data);
}

export async function deleteMember(id: string): Promise<void> {
  return apiDelete(`/members/${id}`);
}

export async function fetchMemberStats(): Promise<MemberStats> {
  return apiGet<MemberStats>("/members/stats");
}
