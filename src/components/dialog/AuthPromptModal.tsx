"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Sparkles,
  Check,
  ArrowRight,
  ShieldCheck,
  Zap,
  Lock,
  UserCheck,
} from "lucide-react";

export interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolName?: string;
  actionTitle?: string;
  description?: string;
  redirectUrl?: string;
}

export default function AuthPromptModal({
  isOpen,
  onClose,
  toolName = "SEO Intelligence Suite",
  actionTitle = "Unlock Full SEO Intelligence",
  description = "Create your free account to run in-depth website intelligence, track Google keyword rankings, and audit technical health.",
  redirectUrl,
}: AuthPromptModalProps) {
  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const encodedRedirect = redirectUrl
    ? encodeURIComponent(redirectUrl)
    : "";
  const signupHref = encodedRedirect
    ? `/signup?redirect=${encodedRedirect}`
    : "/signup";
  const loginHref = encodedRedirect
    ? `/login?redirect=${encodedRedirect}`
    : "/login";

  return (
    <AnimatePresence>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(15, 23, 42, 0.72)",
          backdropFilter: "blur(6px)",
          padding: "16px",
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background: "var(--bg-primary, #ffffff)",
            color: "var(--text-primary, #0f172a)",
            borderRadius: "20px",
            maxWidth: "480px",
            width: "100%",
            padding: "32px 28px",
            boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.35)",
            position: "relative",
            border: "1px solid var(--border-primary, #e2e8f0)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: "18px",
              right: "18px",
              background: "rgba(100, 116, 139, 0.08)",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-secondary, #64748b)",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>

          {/* Header pill badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 12px",
              background: "rgba(16, 185, 129, 0.12)",
              color: "#10b981",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.02em",
              marginBottom: "16px",
            }}
          >
            <Sparkles size={13} />
            <span>50 Free Welcome Credits Included</span>
          </div>

          {/* Title & Description */}
          <h3
            style={{
              fontSize: "22px",
              fontWeight: 800,
              lineHeight: 1.25,
              color: "var(--text-primary, #0f172a)",
              marginBottom: "8px",
              letterSpacing: "-0.02em",
            }}
          >
            {actionTitle}
          </h3>

          <p
            style={{
              fontSize: "13.5px",
              color: "var(--text-secondary, #64748b)",
              lineHeight: 1.55,
              marginBottom: "20px",
            }}
          >
            {description}
          </p>

          {/* Value Checklist */}
          <div
            style={{
              background: "var(--bg-secondary, #f8fafc)",
              borderRadius: "14px",
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              marginBottom: "24px",
              border: "1px solid var(--border-primary, #f1f5f9)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--text-primary, #1e293b)", fontWeight: 500 }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
                <Check size={12} strokeWidth={3} />
              </div>
              <span><strong>50 Free Credits</strong> instantly added to test all tools</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--text-primary, #1e293b)", fontWeight: 500 }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Full competitor traffic, top pages & backlink analysis</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--text-primary, #1e293b)", fontWeight: 500 }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
                <Check size={12} strokeWidth={3} />
              </div>
              <span>Daily Google keyword tracking across desktop & mobile</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Link
              href={signupHref}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                width: "100%",
                padding: "12px 20px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                color: "#ffffff",
                fontSize: "14.5px",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 14px rgba(255, 107, 53, 0.35)",
                transition: "all 0.15s ease",
              }}
            >
              <span>Get Started Free (50 Credits)</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              href={loginHref}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                width: "100%",
                padding: "10px 20px",
                borderRadius: "12px",
                background: "transparent",
                color: "var(--text-secondary, #475569)",
                fontSize: "13.5px",
                fontWeight: 600,
                textDecoration: "none",
                border: "1px solid var(--border-primary, #e2e8f0)",
                transition: "all 0.15s ease",
              }}
            >
              <UserCheck size={15} />
              <span>Already have an account? Sign In</span>
            </Link>
          </div>

          {/* Trust reassurance */}
          <div
            style={{
              marginTop: "18px",
              textAlign: "center",
              fontSize: "11.5px",
              color: "var(--text-tertiary, #94a3b8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <ShieldCheck size={13} color="#10b981" />
            <span>100% Free to start • No credit card required • Instant setup</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
