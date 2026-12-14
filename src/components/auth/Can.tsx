"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";

export interface CanProps {
  permission?: string;
  role?: string | string[];
  workspaceRole?: string | string[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Declarative Authorization Guard component.
 * Conditionally renders children if the authenticated user possesses
 * the required role, workspace member role, or granular permission.
 * Super Admin always has full access.
 */
export const Can: React.FC<CanProps> = ({
  permission,
  role,
  workspaceRole,
  fallback = null,
  children,
}) => {
  const { user, workspace, can, hasRole, hasWorkspaceRole } = useAuth();

  if (!user) {
    return <>{fallback}</>;
  }

  // Super Admin bypasses all UI guards
  if (user.role === "super_admin") {
    return <>{children}</>;
  }

  // Check system role
  if (role && !hasRole(role)) {
    return <>{fallback}</>;
  }

  // Check workspace member role
  if (workspaceRole && (!workspace || !hasWorkspaceRole(workspaceRole))) {
    return <>{fallback}</>;
  }

  // Check specific granular permission
  if (permission && !can(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default Can;
