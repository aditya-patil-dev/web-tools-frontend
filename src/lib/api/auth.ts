import { api } from "./api";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LoginPayload {
  email: string;
  password: string;
  client?: "admin" | "customer";
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  phone_number?: string;
}

export interface LoginUser {
  id: string;
  full_name: string;
  email: string;
  phone_number: string | null;
  role: string;
  account_status: string;
  email_verified: boolean;
  last_login_at?: string;
  plan_tier?: string;
  permissions?: string[];
}

export interface LoginWorkspace {
  id: string;
  name: string;
  type: string;
  status: string;
  member_role: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: LoginUser;
    workspace: LoginWorkspace;
    credits: number;
  };
  token: string;
  expires_in: number;
  verification_token?: string;
}

export interface MeResponse {
  success: boolean;
  data: {
    user: LoginUser;
    workspace: LoginWorkspace | null;
    credits: number;
  };
}

// ─── API Calls ────────────────────────────────────────────────────────────────

export async function loginRequest(
  payload: LoginPayload,
): Promise<AuthResponse> {
  return api.post<AuthResponse>("/users/login", payload);
}

export async function registerRequest(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  return api.post<AuthResponse>("/users/register", payload);
}

export async function sendSignupOtpRequest(
  payload: RegisterPayload,
): Promise<{ success: boolean; message: string }> {
  return api.post<{ success: boolean; message: string }>("/users/send-signup-otp", payload);
}

export async function verifySignupOtpRequest(
  email: string,
  otp: string,
): Promise<AuthResponse> {
  return api.post<AuthResponse>("/users/verify-signup-otp", { email, otp });
}

export async function resendSignupOtpRequest(
  email: string,
): Promise<{ success: boolean; message: string }> {
  return api.post<{ success: boolean; message: string }>("/users/resend-signup-otp", { email });
}

export async function getMeRequest(): Promise<MeResponse> {
  return api.get<MeResponse>("/users/me");
}

export async function verifyEmailRequest(token: string): Promise<{ success: boolean; message: string }> {
  return api.post("/users/verify-email", { token });
}

export async function forgotPasswordRequest(email: string): Promise<{ success: boolean; message: string; reset_token?: string }> {
  return api.post("/users/forgot-password", { email });
}

export async function resetPasswordRequest(token: string, new_password: string): Promise<{ success: boolean; message: string }> {
  return api.post("/users/reset-password", { token, new_password });
}

export async function logoutRequest(): Promise<void> {
  try {
    await api.post("/users/logout");
  } catch {
    // Silently fail — client clears cookie/state regardless
  }
}
