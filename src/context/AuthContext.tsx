"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  LoginUser,
  LoginWorkspace,
  getMeRequest,
} from "@/lib/api/auth";
import {
  loginCustomerAction,
  registerCustomerAction,
  logoutCustomerAction,
  sendSignupOtpAction,
  verifySignupOtpAction,
  resendSignupOtpAction,
} from "@/lib/api/auth.actions";

interface AuthContextType {
  user: LoginUser | null;
  workspace: LoginWorkspace | null;
  credits: number;
  isAuthenticated: boolean;
  isLoading: boolean;
  can: (permissionCode: string) => boolean;
  hasRole: (roles: string | string[]) => boolean;
  hasWorkspaceRole: (roles: string | string[]) => boolean;
  hasTier: (minTier: "free_starter" | "pro_monthly" | "agency_monthly") => boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; message?: string }>;
  register: (payload: { full_name: string; email: string; password: string; phone_number?: string }) => Promise<{ success: boolean; message?: string }>;
  sendSignupOtp: (payload: { full_name: string; email: string; password: string; phone_number?: string }) => Promise<{ success: boolean; message?: string }>;
  verifySignupOtp: (email: string, otp: string) => Promise<{ success: boolean; message?: string }>;
  resendSignupOtp: (email: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  workspace: null,
  credits: 0,
  isAuthenticated: false,
  isLoading: true,
  can: () => false,
  hasRole: () => false,
  hasWorkspaceRole: () => false,
  hasTier: () => false,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  sendSignupOtp: async () => ({ success: false }),
  verifySignupOtp: async () => ({ success: false }),
  resendSignupOtp: async () => ({ success: false }),
  logout: async () => {},
  refreshUser: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<LoginUser | null>(null);
  const [workspace, setWorkspace] = useState<LoginWorkspace | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await getMeRequest();
      if (res?.data?.user) {
        setUser(res.data.user);
        setWorkspace(res.data.workspace);
        setCredits(res.data.credits || 0);
      } else {
        setUser(null);
        setWorkspace(null);
        setCredits(0);
      }
    } catch {
      // Check if client-side fallback cookie exists
      if (typeof document !== "undefined") {
        const raw = document.cookie
          .split("; ")
          .find((row) => row.startsWith("auth_user="))
          ?.split("=")[1];
        if (raw) {
          try {
            const parsed = JSON.parse(decodeURIComponent(raw));
            if (parsed?.user) {
              setUser(parsed.user);
              setWorkspace(parsed.workspace);
              setCredits(parsed.credits || 0);
            }
          } catch {
            setUser(null);
            setWorkspace(null);
            setCredits(0);
          }
        } else {
          setUser(null);
          setWorkspace(null);
          setCredits(0);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string, rememberMe = true) => {
    setIsLoading(true);
    const res = await loginCustomerAction(email, password, rememberMe);
    if (res.success) {
      await refreshUser();
    }
    setIsLoading(false);
    return res;
  };

  const register = async (payload: { full_name: string; email: string; password: string; phone_number?: string }) => {
    setIsLoading(true);
    const res = await registerCustomerAction(payload);
    if (res.success) {
      await refreshUser();
    }
    setIsLoading(false);
    return res;
  };

  const sendSignupOtp = async (payload: { full_name: string; email: string; password: string; phone_number?: string }) => {
    return await sendSignupOtpAction(payload);
  };

  const verifySignupOtp = async (email: string, otp: string) => {
    setIsLoading(true);
    const res = await verifySignupOtpAction(email, otp);
    if (res.success) {
      await refreshUser();
    }
    setIsLoading(false);
    return res;
  };

  const resendSignupOtp = async (email: string) => {
    return await resendSignupOtpAction(email);
  };

  const logout = async () => {
    setUser(null);
    setWorkspace(null);
    setCredits(0);
    await logoutCustomerAction();
  };

  const can = useCallback(
    (permissionCode: string): boolean => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      return Boolean(user.permissions?.includes(permissionCode));
    },
    [user]
  );

  const hasRole = useCallback(
    (roles: string | string[]): boolean => {
      if (!user) return false;
      if (user.role === "super_admin") return true;
      const allowed = Array.isArray(roles) ? roles : [roles];
      return allowed.includes(user.role);
    },
    [user]
  );

  const hasWorkspaceRole = useCallback(
    (roles: string | string[]): boolean => {
      if (!workspace) return false;
      if (user?.role === "super_admin" || workspace.member_role === "owner") return true;
      const allowed = Array.isArray(roles) ? roles : [roles];
      return allowed.includes(workspace.member_role);
    },
    [user, workspace]
  );

  const TIER_ORDER: Record<string, number> = {
    free_starter: 0,
    pro_monthly: 1,
    agency_monthly: 2,
  };

  const hasTier = useCallback(
    (minTier: "free_starter" | "pro_monthly" | "agency_monthly"): boolean => {
      if (user?.role === "super_admin") return true;
      const currentTier = user?.plan_tier || "free_starter";
      return (TIER_ORDER[currentTier] ?? 0) >= (TIER_ORDER[minTier] ?? 0);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        credits,
        isAuthenticated: !!user,
        isLoading,
        can,
        hasRole,
        hasWorkspaceRole,
        hasTier,
        login,
        register,
        sendSignupOtp,
        verifySignupOtp,
        resendSignupOtp,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
