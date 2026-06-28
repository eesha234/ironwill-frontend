import type { MembershipPlan, NewPlanInput } from "@apptypes/index";
import { apiGet, apiPost, apiPut, apiDelete, apiPatch } from "./apiClient";

export async function fetchPlans(params?: { active?: boolean }): Promise<MembershipPlan[]> {
  const qs = params?.active !== undefined ? `?active=${params.active}` : "";
  return apiGet<MembershipPlan[]>(`/plans${qs}`);
}

export async function fetchPlan(id: string): Promise<MembershipPlan> {
  return apiGet<MembershipPlan>(`/plans/${id}`);
}

export async function createPlan(data: NewPlanInput): Promise<MembershipPlan> {
  return apiPost<MembershipPlan>("/plans", data);
}

export async function updatePlan(id: string, data: NewPlanInput): Promise<MembershipPlan> {
  return apiPut<MembershipPlan>(`/plans/${id}`, data);
}

export async function togglePlanActive(id: string): Promise<MembershipPlan> {
  return apiPatch<MembershipPlan>(`/plans/${id}/toggle-active`);
}

export async function deletePlan(id: string): Promise<void> {
  return apiDelete(`/plans/${id}`);
}
