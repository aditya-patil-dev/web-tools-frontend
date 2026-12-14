// src/lib/api/account.ts
import { api } from "./api";

export interface UserAccountData {
  id: number;
  full_name: string;
  email: string;
  phone_number?: string | null;
  role: string;
  account_status?: string;
  email_verified?: boolean;
  created_at: string;
  last_login_at?: string | null;
}

export interface BillingProfileData {
  company_name?: string | null;
  gstin?: string | null;
  billing_email?: string | null;
  billing_phone?: string | null;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
}

export interface AccountProfileResponse {
  user: UserAccountData;
  billingProfile: BillingProfileData;
  workspace: {
    id: number;
    name: string;
  };
  subscription: {
    status: string;
    plan_code: string;
    current_period_end?: string | null;
    plan: {
      code: string;
      name: string;
      included_credits: number;
      price_amount: number;
      price_currency: string;
      billing_interval?: string | null;
      limits_json?: any;
    };
  };
  creditBalance: number;
}

export interface InvoiceItem {
  id: number;
  invoice_number: string;
  user_id: number;
  workspace_id: number;
  plan_code: string;
  plan_name: string;
  amount_paid: number;
  subtotal: number;
  tax_amount: number;
  currency: string;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  payment_method: string;
  status: "paid" | "pending" | "refunded" | "failed";
  billing_name?: string | null;
  billing_email?: string | null;
  billing_phone?: string | null;
  company_name?: string | null;
  gstin?: string | null;
  billing_address?: {
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  } | null;
  created_at: string;
}

export interface ActivityLogItem {
  id: number;
  activity_type: string;
  target_query?: string | null;
  description: string;
  credits_used: number;
  ip_address?: string | null;
  user_agent?: string | null;
  status: string;
  metadata_json?: any;
  created_at: string;
}

export interface ActivityLogsResponse {
  data: ActivityLogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    totalActivities: number;
    totalCreditsConsumed: number;
    recentActionCount: number;
  };
}

export interface CreditLedgerItem {
  id: number;
  workspace_id: number;
  user_id?: number | null;
  entry_type: "grant" | "usage" | "purchase" | "refund" | "adjustment";
  amount: number;
  balance_after?: number | null;
  reference_type: string;
  reference_id?: string | null;
  description: string;
  metadata?: any;
  created_at: string;
}

/**
 * Fetch current user account profile, billing profile, subscription, and credits
 */
export async function fetchAccountProfile(): Promise<AccountProfileResponse> {
  const res = await api.get<{ success: boolean; data: AccountProfileResponse }>("/account/profile");
  return res.data;
}

/**
 * Update basic user profile and business billing info
 */
export async function updateAccountProfile(payload: {
  full_name?: string;
  phone_number?: string;
  company_name?: string;
  gstin?: string;
  billing_email?: string;
  billing_phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}): Promise<{ success: boolean; message: string }> {
  return await api.put<{ success: boolean; message: string }>("/account/profile", payload);
}

/**
 * Change account password
 */
export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; message: string }> {
  return await api.post<{ success: boolean; message: string }>("/account/change-password", payload);
}

/**
 * List all invoices
 */
export async function fetchInvoices(): Promise<InvoiceItem[]> {
  const res = await api.get<{ success: boolean; data: InvoiceItem[] }>("/account/invoices");
  return res.data;
}

/**
 * Get single invoice details
 */
export async function fetchInvoiceById(id: number | string): Promise<InvoiceItem> {
  const res = await api.get<{ success: boolean; data: InvoiceItem }>(`/account/invoices/${id}`);
  return res.data;
}

/**
 * Fetch paginated activity logs
 */
export async function fetchActivityLogs(options?: {
  page?: number;
  limit?: number;
  type?: string;
}): Promise<ActivityLogsResponse> {
  const params = new URLSearchParams();
  if (options?.page) params.append("page", String(options.page));
  if (options?.limit) params.append("limit", String(options.limit));
  if (options?.type && options.type !== "ALL") params.append("type", options.type);

  const qs = params.toString() ? `?${params.toString()}` : "";
  const res = await api.get<{
    success: boolean;
    data: ActivityLogItem[];
    pagination: ActivityLogsResponse["pagination"];
    stats: ActivityLogsResponse["stats"];
  }>(`/account/activity${qs}`);

  return {
    data: res.data,
    pagination: res.pagination,
    stats: res.stats,
  };
}

/**
 * Fetch credit ledger entries
 */
export async function fetchCreditLedger(limit = 50): Promise<CreditLedgerItem[]> {
  const res = await api.get<{ success: boolean; data: CreditLedgerItem[] }>(`/account/credit-ledger?limit=${limit}`);
  return res.data;
}
