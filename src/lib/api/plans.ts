import { api } from "./api";

export interface PlanItem {
  id: number;
  code: string;
  name: string;
  description: string;
  price_amount: number;
  price_currency: string;
  billing_interval: string;
  included_credits: number;
  is_active: boolean;
  assigned_tools_count: number;
  services: Record<string, boolean>;
  quotas: Record<string, number>;
}

export interface PlanMatrixTool {
  id: number;
  title: string;
  slug: string;
  category_slug: string;
  is_assigned: boolean;
}

export interface PlanMatrixData {
  plan: {
    id: number;
    code: string;
    name: string;
    price_amount: number;
    price_currency: string;
    included_credits: number;
    is_active: boolean;
  };
  tools: PlanMatrixTool[];
  services: Record<string, boolean>;
  quotas: Record<string, number>;
}

export async function getPlansRequest(): Promise<{ success: boolean; data: PlanItem[] }> {
  return api.get<{ success: boolean; data: PlanItem[] }>("/admin/plans");
}

export async function getPlanMatrixRequest(planId: number | string): Promise<{ success: boolean; data: PlanMatrixData }> {
  return api.get<{ success: boolean; data: PlanMatrixData }>(`/admin/plans/${planId}/matrix`);
}

export async function updatePlanToolsRequest(
  planId: number | string,
  toolIds: number[]
): Promise<{ success: boolean; message: string; assigned_count: number }> {
  return api.put<{ success: boolean; message: string; assigned_count: number }>(
    `/admin/plans/${planId}/tools`,
    { tool_ids: toolIds }
  );
}

export async function updatePlanServicesRequest(
  planId: number | string,
  services: Record<string, boolean>
): Promise<{ success: boolean; message: string }> {
  return api.put<{ success: boolean; message: string }>(
    `/admin/plans/${planId}/services`,
    { services }
  );
}

export async function updatePlanQuotasRequest(
  planId: number | string,
  quotas: Record<string, number>
): Promise<{ success: boolean; message: string }> {
  return api.put<{ success: boolean; message: string }>(
    `/admin/plans/${planId}/quotas`,
    { quotas }
  );
}

export interface CreatePlanPayload {
  code: string;
  name: string;
  description?: string;
  price_amount: number;
  price_currency?: string;
  billing_interval?: string;
  included_credits?: number;
}

export async function createPlanRequest(
  payload: CreatePlanPayload
): Promise<{ success: boolean; message: string; data: PlanItem }> {
  return api.post<{ success: boolean; message: string; data: PlanItem }>("/admin/plans", payload);
}
