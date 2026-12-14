// src/lib/api/billing.ts
import { api } from "./api";

export interface PlanItem {
  id: string;
  code: string;
  plan_type: "subscription" | "credit_pack" | "addon";
  name: string;
  description: string;
  price_amount: number;
  price_currency: string;
  billing_interval?: "monthly" | "yearly" | null;
  included_credits: number;
  limits_json?: any;
  provider_price_id?: string | null;
  is_active: boolean;
}

export interface BillingStatusResponse {
  success: boolean;
  data: {
    workspace_id: number;
    credits: number;
    subscription: {
      plan_code: string;
      plan_name: string;
      status: string;
      current_period_start: string;
      current_period_end: string;
    } | null;
  };
}

export interface CreateOrderResponse {
  success: boolean;
  data: {
    orderId: string;
    amount: number;
    currency: string;
    keyId: string;
    plan: PlanItem;
    isSimulated?: boolean;
  };
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
  plan_code: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  creditsGranted: number;
  newBalance: number;
}

/**
 * Fetch all available pricing plans
 */
export async function fetchPlans(): Promise<PlanItem[]> {
  const res = await api.get<{ success: boolean; data: PlanItem[] }>("/billing/plans");
  return res.data;
}

/**
 * Fetch current workspace subscription and credit balance
 */
export async function fetchBillingStatus(): Promise<BillingStatusResponse["data"]> {
  const res = await api.get<BillingStatusResponse>("/billing/status");
  return res.data;
}

/**
 * Create a Razorpay Order
 */
export async function createOrder(planCode: string): Promise<CreateOrderResponse["data"]> {
  const res = await api.post<CreateOrderResponse>("/billing/create-order", { plan_code: planCode });
  return res.data;
}

/**
 * Verify Razorpay Payment Signature
 */
export async function verifyPayment(payload: VerifyPaymentPayload): Promise<VerifyPaymentResponse> {
  return await api.post<VerifyPaymentResponse>("/billing/verify-payment", payload);
}
