"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { forgotPasswordRequest } from "@/lib/api/auth";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldCheck,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      await forgotPasswordRequest(email.trim());
      setSubmitted(true);
    } catch {
      setError("Failed to process request. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page-root">
      <main className="auth-form-side" style={{ minHeight: "100vh" }}>
        <motion.div
          className="auth-form-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ maxWidth: 480 }}
        >
          {/* Top Navigation */}
          <div className="auth-card-top-nav">
            <Link href="/login" className="auth-back-link">
              <ArrowLeft size={14} />
              <span>Back to Sign In</span>
            </Link>

            <Link href="/" className="auth-mobile-logo">
              <span className="auth-brand-dot" style={{ width: 8, height: 8 }} />
              <span>Fusion</span>Tools
            </Link>
          </div>

          {submitted ? (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(16, 185, 129, 0.12)",
                  border: "1px solid rgba(16, 185, 129, 0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  color: "#10b981",
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h2 className="auth-header-title" style={{ fontSize: "1.45rem", marginBottom: 8 }}>
                Check Your Inbox
              </h2>
              <p className="auth-header-subtitle" style={{ marginBottom: 24 }}>
                If an account exists for <strong>{email}</strong>, we have sent password reset
                instructions to it. Please check your spam folder if it doesn&apos;t arrive in 2 minutes.
              </p>

              <Link
                href="/login"
                className="auth-submit-button"
                style={{ textDecoration: "none" }}
              >
                <span>Return to Sign In</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="auth-header-wrap">
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: "rgba(255, 107, 53, 0.1)",
                    border: "1px solid rgba(255, 107, 53, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ff6b35",
                    marginBottom: 16,
                  }}
                >
                  <KeyRound size={22} />
                </div>
                <h2 className="auth-header-title">Reset Your Password</h2>
                <p className="auth-header-subtitle">
                  Enter your email address and we will send you secure recovery instructions.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={onSubmit} className="auth-form-fields">
                <div className="auth-field-group">
                  <label htmlFor="recoveryEmail" className="auth-label">
                    Account Email Address
                  </label>
                  <div className="auth-input-box">
                    <div className="auth-input-icon">
                      <Mail size={18} />
                    </div>
                    <input
                      id="recoveryEmail"
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="auth-input"
                      autoComplete="email"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.div
                      className="auth-alert-error"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      role="alert"
                    >
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={isSubmitting || !email.trim()}
                  className="auth-submit-button"
                >
                  {isSubmitting ? (
                    <>
                      <span className="auth-button-spinner" />
                      <span>Sending Instructions...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Recovery Instructions</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

              <div className="auth-footer-nav">
                <p className="auth-footer-text">
                  Remember your password?{" "}
                  <Link href="/login" className="auth-switch-link">
                    Sign In &rarr;
                  </Link>
                </p>
                <div className="auth-security-pill">
                  <ShieldCheck size={14} color="#10b981" />
                  <span>Secure automated password recovery link</span>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
