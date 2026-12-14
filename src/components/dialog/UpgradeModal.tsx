"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, X, Sparkles, Check, ArrowRight } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredCredits?: number;
  currentCredits?: number;
  toolName?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  requiredCredits = 1,
  currentCredits = 0,
  toolName = "SEO Intelligence Tool",
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(15, 23, 42, 0.65)",
          backdropFilter: "blur(4px)",
          padding: "16px",
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.2 }}
          style={{
            background: "var(--bg-primary, #ffffff)",
            color: "var(--text-primary, #0f172a)",
            borderRadius: "16px",
            maxWidth: "460px",
            width: "100%",
            padding: "28px",
            boxShadow: "0 20px 40px -15px rgba(0,0,0,0.25)",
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
              top: "16px",
              right: "16px",
              background: "none",
              border: "none",
              color: "var(--text-secondary, #64748b)",
              cursor: "pointer",
              padding: "4px",
            }}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          {/* Icon Badge */}
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "rgba(255, 107, 53, 0.12)",
              color: "#ff6b35",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
            }}
          >
            <Zap size={24} />
          </div>

          <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>
            Credit Limit Reached
          </h3>

          <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", lineHeight: 1.5, marginBottom: "16px" }}>
            To run <strong>{toolName}</strong>, you need <strong>{requiredCredits} credits</strong> (your current balance is{" "}
            <strong>{currentCredits}</strong>).
          </p>

          {/* Plan highlights box */}
          <div
            style={{
              background: "var(--bg-secondary, #f8fafc)",
              border: "1px solid var(--border-primary, #e2e8f0)",
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 700, fontSize: "14px", color: "#ff6b35", marginBottom: "8px" }}>
              <Sparkles size={16} />
              <span>Upgrade to Pro Marketer (₹999/mo)</span>
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "13px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Check size={14} color="#059669" /> 1,000 Monthly Credits (Instant refill)
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Check size={14} color="#059669" /> Daily SERP & Keyword Tracking (200 keywords)
              </li>
              <li style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Check size={14} color="#059669" /> Full Website Technical Audit (1,000 pages)
              </li>
            </ul>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Link
              href="/pricing"
              onClick={onClose}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "14px",
                padding: "12px 20px",
                borderRadius: "8px",
                textDecoration: "none",
                textAlign: "center",
              }}
            >
              <span>View Plans & Top-Ups</span>
              <ArrowRight size={16} />
            </Link>

            <button
              onClick={onClose}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-secondary, #64748b)",
                fontSize: "13px",
                cursor: "pointer",
                padding: "8px",
              }}
            >
              Maybe later
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UpgradeModal;
