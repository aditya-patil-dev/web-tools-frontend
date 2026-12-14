"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { loginAction } from "@/lib/api/auth.actions";
import {
  ShieldAlert,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Terminal,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isValid = useMemo(() => {
    const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
    const passOk = password.trim().length >= 6;
    return emailOk && passOk;
  }, [email, password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isValid) {
      setError("Please enter a valid administrative email and password (min 6 characters).");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await loginAction(email.trim(), password.trim(), rememberMe);

      if (!result.success) {
        setError(result.message || "Authentication failed. Invalid administrative credentials.");
        return;
      }

      router.push("/admin");
    } catch {
      setError("An unexpected server error occurred. Please verify your connection.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="admin-portal-root">
      <motion.div
        className="admin-portal-box"
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="admin-card-accent-bar" />

        {/* Crest & Portal Badge */}
        <div className="admin-crest-wrap">
          <div className="admin-crest-icon-box">
            <Terminal size={24} />
          </div>
          <span className="admin-badge-pill">
            <ShieldAlert size={14} />
            <span>Restricted Gateway</span>
          </span>
        </div>

        {/* Title & Subtitle */}
        <h1 className="admin-portal-title">FusionTools Admin</h1>
        <p className="admin-portal-sub">
          Control Plane authentication for platform administrators and operators.
        </p>

        {/* Security Notice */}
        <div className="admin-warning-strip">
          <ShieldAlert size={16} style={{ flexShrink: 0 }} />
          <span>
            Authorized personnel only. All access attempts are recorded and audited.
          </span>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="auth-form-fields">
          {/* Admin Email */}
          <div className="auth-field-group">
            <label htmlFor="adminEmail" className="auth-label">
              Admin Email
            </label>
            <div className="auth-input-box">
              <div className="auth-input-icon">
                <Mail size={18} />
              </div>
              <input
                id="adminEmail"
                type="email"
                placeholder="admin@fusiontools.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-input"
                autoComplete="email"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Admin Password */}
          <div className="auth-field-group">
            <div className="auth-field-label-row">
              <label htmlFor="adminPassword" className="auth-label">
                Security Password
              </label>
              <Link href="/forgot-password" className="auth-forgot-link">
                Reset key?
              </Link>
            </div>
            <div className="auth-input-box">
              <div className="auth-input-icon">
                <Lock size={18} />
              </div>
              <input
                id="adminPassword"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="auth-input"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-input-toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Workstation */}
          <div className="auth-checkbox-row">
            <label className="auth-custom-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
            </label>
            <span
              className="auth-checkbox-label"
              onClick={() => setRememberMe(!rememberMe)}
            >
              Remember this secure workstation
            </span>
          </div>

          {/* Error Banner */}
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

          {/* Submit Action */}
          <button
            type="submit"
            className="admin-submit-btn"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="auth-button-spinner" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <>
                <span>Authenticate &amp; Enter Console</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Footer Navigation */}
        <div className="admin-footer-links">
          <Link href="/login" className="admin-nav-link">
            <ArrowLeft size={14} />
            <span>Customer Portal</span>
          </Link>
          <Link href="/" className="admin-nav-link">
            <span>Website Home</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <span style={{ fontSize: "0.72rem", color: "#64748b", display: "inline-flex", alignItems: "center", gap: 5 }}>
            <ShieldCheck size={13} color="#10b981" />
            AES-256 Session Encryption • Strict IP Rate Limiting Active
          </span>
        </div>
      </motion.div>
    </div>
  );
}
