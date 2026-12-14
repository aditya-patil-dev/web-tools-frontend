"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  loginRequest,
  registerRequest,
  logoutRequest,
  sendSignupOtpRequest,
  verifySignupOtpRequest,
  resendSignupOtpRequest,
  RegisterPayload,
} from "@/lib/api/auth";

// ─── ADMIN ACTIONS ────────────────────────────────────────────────────────────

export async function loginAction(
  email: string,
  password: string,
  rememberMe: boolean = false,
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await loginRequest({
      email,
      password,
      client: "admin",
    });

    const cookieStore = await cookies();
    // Clear any customer session to avoid cross-session contamination
    cookieStore.delete("auth_token");
    cookieStore.delete("auth_user");

    const tokenMaxAge = rememberMe
      ? 30 * 24 * 60 * 60
      : result.expires_in || 7 * 24 * 60 * 60;

    cookieStore.set("admin_token", result.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: tokenMaxAge,
    });

    cookieStore.set(
      "admin_user",
      JSON.stringify({
        id: result.data.user.id,
        full_name: result.data.user.full_name,
        email: result.data.user.email,
        role: result.data.user.role,
        workspace: result.data.workspace,
        plan_tier: result.data.user.plan_tier,
        permissions: result.data.user.permissions,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: tokenMaxAge,
      },
    );

    return { success: true };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Login failed. Please check your credentials.";

    return { success: false, message };
  }
}

export async function logoutAction(): Promise<void> {
  try {
    await logoutRequest();
  } catch {
    // ignore
  }

  const cookieStore = await cookies();
  cookieStore.delete("admin_token");
  cookieStore.delete("admin_user");

  redirect("/admin-login");
}

// ─── CUSTOMER ACTIONS (SEO TOOL USERS) ────────────────────────────────────────

export async function loginCustomerAction(
  email: string,
  password: string,
  rememberMe: boolean = true,
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await loginRequest({
      email,
      password,
      client: "customer",
    });

    const cookieStore = await cookies();
    // Clear any admin session so customer portal strictly operates in customer context
    cookieStore.delete("admin_token");
    cookieStore.delete("admin_user");

    const tokenMaxAge = rememberMe
      ? 30 * 24 * 60 * 60
      : result.expires_in || 7 * 24 * 60 * 60;

    cookieStore.set("auth_token", result.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: tokenMaxAge,
    });

    cookieStore.set(
      "auth_user",
      JSON.stringify({
        user: result.data.user,
        workspace: result.data.workspace,
        credits: result.data.credits,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: tokenMaxAge,
      },
    );

    return { success: true };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Invalid email or password.";
    return { success: false, message };
  }
}

export async function registerCustomerAction(
  payload: RegisterPayload,
): Promise<{ success: boolean; message?: string; verification_token?: string }> {
  try {
    const result = await registerRequest(payload);

    const cookieStore = await cookies();
    // Clear any admin session so customer portal strictly operates in customer context
    cookieStore.delete("admin_token");
    cookieStore.delete("admin_user");

    const tokenMaxAge = result.expires_in || 7 * 24 * 60 * 60;

    cookieStore.set("auth_token", result.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: tokenMaxAge,
    });

    cookieStore.set(
      "auth_user",
      JSON.stringify({
        user: result.data.user,
        workspace: result.data.workspace,
        credits: result.data.credits,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: tokenMaxAge,
      },
    );

    return {
      success: true,
      message: result.message,
      verification_token: result.verification_token,
    };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Registration failed. Please try again.";
    return { success: false, message };
  }
}

export async function sendSignupOtpAction(
  payload: RegisterPayload,
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await sendSignupOtpRequest(payload);
    return { success: true, message: result.message };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Failed to send verification code. Please check your email.";
    return { success: false, message };
  }
}

export async function verifySignupOtpAction(
  email: string,
  otp: string,
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await verifySignupOtpRequest(email, otp);

    const cookieStore = await cookies();
    // Clear any admin session so customer portal strictly operates in customer context
    cookieStore.delete("admin_token");
    cookieStore.delete("admin_user");

    const tokenMaxAge = result.expires_in || 7 * 24 * 60 * 60;

    cookieStore.set("auth_token", result.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: tokenMaxAge,
    });

    cookieStore.set(
      "auth_user",
      JSON.stringify({
        user: result.data.user,
        workspace: result.data.workspace,
        credits: result.data.credits,
      }),
      {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: tokenMaxAge,
      },
    );

    return { success: true, message: result.message };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Verification failed. Please check your code.";
    return { success: false, message };
  }
}

export async function resendSignupOtpAction(
  email: string,
): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await resendSignupOtpRequest(email);
    return { success: true, message: result.message };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Failed to resend code. Please try again.";
    return { success: false, message };
  }
}

export async function logoutCustomerAction(): Promise<void> {
  try {
    await logoutRequest();
  } catch {
    // ignore
  }

  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  cookieStore.delete("auth_user");

  redirect("/login");
}
