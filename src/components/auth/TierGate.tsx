"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Lock } from "lucide-react";

export interface TierGateProps {
  minTier?: "free_starter" | "pro_monthly" | "agency_monthly";
  featureName?: string;
  fallbackMode?: "locked" | "hide" | "custom";
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Declarative Subscription Tier Guard component.
 * Displays locked card or upgrade prompt when the user's plan is below the required tier.
 */
export const TierGate: React.FC<TierGateProps> = ({
  minTier = "pro_monthly",
  featureName,
  fallbackMode = "locked",
  fallback,
  children,
}) => {
  const { user, hasTier } = useAuth();

  // Super Admin always bypasses tier locks
  if (user?.role === "super_admin") {
    return <>{children}</>;
  }

  const isUnlocked = hasTier(minTier);

  if (isUnlocked) {
    return <>{children}</>;
  }

  if (fallbackMode === "hide") {
    return null;
  }

  if (fallbackMode === "custom" && fallback) {
    return <>{fallback}</>;
  }

  const tierLabel = minTier === "agency_monthly" ? "Agency Suite" : "Pro Plan";

  return (
    <div
      style={{
        padding: "1.5rem",
        borderRadius: "12px",
        border: "1.5px dashed #f59e0b",
        backgroundColor: "rgba(254, 243, 199, 0.35)",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5rem",
        margin: "1rem 0",
      }}
    >
      <div
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "50%",
          backgroundColor: "#fef3c7",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#d97706",
          marginBottom: "0.25rem",
        }}
      >
        <Lock size={20} />
      </div>
      <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 700, color: "#1e293b" }}>
        {featureName ? `${featureName} is a ${tierLabel} Feature` : `${tierLabel} Exclusive Feature`}
      </h4>
      <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b", maxWidth: "420px" }}>
        Unlock higher capacity, automated audits, and deeper SEO intelligence by upgrading your workspace plan.
      </p>
      <Link
        href="/pricing"
        style={{
          marginTop: "0.5rem",
          display: "inline-flex",
          alignItems: "center",
          gap: "0.35rem",
          padding: "0.45rem 1.15rem",
          backgroundColor: "#f59e0b",
          color: "#ffffff",
          borderRadius: "8px",
          fontWeight: 600,
          fontSize: "0.85rem",
          textDecoration: "none",
          transition: "background-color 0.2s",
        }}
        onMouseOver={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = "#d97706")}
        onMouseOut={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = "#f59e0b")}
      >
        Upgrade to {tierLabel}
      </Link>
    </div>
  );
};

export default TierGate;
