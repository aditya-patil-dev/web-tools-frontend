// src/app/(workspace)/layout.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "@/styles/workspace-layout.css";
import { WorkspaceProvider, useWorkspace } from "@/context/WorkspaceContext";
import WorkspaceHeader from "@/components/workspace/WorkspaceHeader";
import WorkspaceDock from "@/components/workspace/WorkspaceDock";
import WorkspaceUtilitiesTray from "@/components/workspace/WorkspaceUtilitiesTray";
import CreateProjectModal from "@/components/workspace/CreateProjectModal";
import { useAuth } from "@/context/AuthContext";

function WorkspaceShellInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { isGateLocked } = useWorkspace();

  const isBlocked = isGateLocked || (!isLoading && !isAuthenticated && !user);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !user) {
      if (typeof window !== "undefined") {
        const currentPath =
          window.location.pathname + window.location.search;
        router.replace(
          `/login?redirect=${encodeURIComponent(currentPath)}`
        );
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  // Loading state or redirecting state
  if (isLoading || isBlocked) {
    return (
      <div
        className="workspace-root"
        style={{
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "var(--bg-secondary, #f8fafc)",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "3px solid #e2e8f0",
            borderTopColor: "#ff6b35",
            borderRadius: "50%",
            animation: "workspaceSpin 0.8s linear infinite",
          }}
        />
        <style jsx>{`
          @keyframes workspaceSpin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
        <span
          style={{
            fontSize: "0.88rem",
            color: "#64748b",
            fontWeight: 600,
          }}
        >
          Redirecting to sign in...
        </span>
      </div>
    );
  }

  return (
    <div className="workspace-root">
      {/* ── Top Header Utility Omnibar ── */}
      <WorkspaceHeader />

      {/* ── Workspace Body (Left Dock + Main Canvas + Slide-Over Tray) ── */}
      <div className="workspace-body">
        {/* Left Workflow Dock (The 4 Pillars) */}
        <WorkspaceDock />

        {/* Dynamic Canvas (Dashboard, Projects, or Embedded Tools) */}
        <main className="workspace-canvas">{children}</main>

        {/* Slide-Over Quick Utilities Drawer */}
        <WorkspaceUtilitiesTray />
      </div>

      {/* Create Project Modal */}
      <CreateProjectModal />
    </div>
  );
}

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WorkspaceProvider>
      <WorkspaceShellInner>{children}</WorkspaceShellInner>
    </WorkspaceProvider>
  );
}
