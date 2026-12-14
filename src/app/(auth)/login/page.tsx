"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Zap,
  BarChart3,
  Star,
  AlertCircle,
  Search,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/seo/tools/keyword-research";
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      setError("Please enter a valid email and your password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await login(email.trim(), password.trim(), rememberMe);

      if (!result.success) {
        setError(result.message || "Invalid email or password. Please try again.");
        return;
      }

      router.push(redirectTarget);
    } catch {
      setError("Something went wrong. Please check your credentials and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page-root">
      <div className="auth-split-wrapper">
        {/* ── Left Showcase Column (Desktop) ────────────────────── */}
        <section className="auth-showcase-side" aria-label="Feature Overview">
          <div className="auth-showcase-glow-1" />
          <div className="auth-showcase-glow-2" />
          <div className="auth-showcase-grid" />

          {/* Top Brand Logo */}
          <Link href="/" className="auth-showcase-brand" title="Back to FusionTools Home">
            <span className="auth-brand-dot" />
            <span className="auth-brand-logo-text">
              Fusion<span>Tools</span>
            </span>
          </Link>

          {/* Main Showcase Content */}
          <div className="auth-showcase-body">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="auth-showcase-pill">
                <Sparkles size={14} />
                <span>Next-Gen Creator &amp; SEO Suite</span>
              </div>

              <h1 className="auth-showcase-title">
                Supercharge your workflow with{" "}
                <span className="gradient-text">50+ intelligent tools.</span>
              </h1>

              <p className="auth-showcase-subtitle">
                Access real-time keyword volumes, difficulty scoring, bulk image converters,
                and web developer utilities all inside one fast workspace.
              </p>
            </motion.div>

            {/* Feature Highlights */}
            <div className="auth-showcase-features">
              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <BarChart3 size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>Live Keyword &amp; SERP Intelligence</h4>
                  <p>Explore search volume, KD difficulty, intent, and CPC metrics instantly.</p>
                </div>
              </div>

              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <Zap size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>Lightning-Fast Web &amp; File Utilities</h4>
                  <p>Client-side image compression, PDF converters, and code formatters.</p>
                </div>
              </div>

              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <ShieldCheck size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>Privacy-First &amp; Cloud Secure</h4>
                  <p>Zero data leaks, client-side encryption, and 99.9% verified uptime.</p>
                </div>
              </div>
            </div>

            {/* Live Interactive Preview Card */}
            <motion.div
              className="auth-tool-preview-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="auth-preview-header">
                <span className="auth-preview-badge">
                  <span className="badge-pulse-indicator" style={{ width: 7, height: 7 }} />
                  Live Keyword Explorer
                </span>
                <span className="auth-preview-tag">Global Metrics</span>
              </div>
              <div className="auth-preview-keyword-bar">
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Search size={16} color="#ff8c5a" />
                  <span className="auth-preview-query">&quot;best seo tools&quot;</span>
                </div>
                <div className="auth-preview-stats">
                  <div className="auth-stat-col">
                    <div className="auth-stat-val">165,000</div>
                    <div className="auth-stat-lbl">Volume</div>
                  </div>
                  <div className="auth-stat-col">
                    <div className="auth-stat-val" style={{ color: "#10b981" }}>34% (Easy)</div>
                    <div className="auth-stat-lbl">KD Score</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Showcase Footer / Social Proof */}
          <div className="auth-showcase-footer">
            <div className="auth-trust-group">
              <div className="auth-avatar-stack">
                <span className="auth-avatar-pill">AD</span>
                <span className="auth-avatar-pill av-2">RK</span>
                <span className="auth-avatar-pill av-3">SL</span>
              </div>
              <div className="auth-trust-text">
                Trusted by <strong>12,000+</strong> creators &amp; pros
              </div>
            </div>
            <div className="auth-trust-rating">
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <span>4.9/5 Rating</span>
            </div>
          </div>
        </section>

        {/* ── Right Form Column ────────────────────────────────── */}
        <main className="auth-form-side">
          <motion.div
            className="auth-form-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {/* Top Navigation */}
            <div className="auth-card-top-nav">
              <Link href="/" className="auth-back-link">
                <ArrowLeft size={14} />
                <span>Back to Home</span>
              </Link>

              {/* Mobile Brand Logo */}
              <div className="auth-mobile-logo-wrap">
                <Link href="/" className="auth-mobile-logo">
                  <span className="auth-brand-dot" style={{ width: 8, height: 8 }} />
                  <span>Fusion</span>Tools
                </Link>
              </div>
            </div>

            {/* Header Block */}
            <div className="auth-header-wrap">
              <h2 className="auth-header-title">Welcome Back</h2>
              <p className="auth-header-subtitle">
                Enter your credentials to access your FusionTools account.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={onSubmit} className="auth-form-fields">
              {/* Email Field */}
              <div className="auth-field-group">
                <label htmlFor="email" className="auth-label">
                  Email Address
                </label>
                <div className="auth-input-box">
                  <div className="auth-input-icon">
                    <Mail size={18} />
                  </div>
                  <input
                    id="email"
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

              {/* Password Field */}
              <div className="auth-field-group">
                <div className="auth-field-label-row">
                  <label htmlFor="password" className="auth-label">
                    Password
                  </label>
                  <Link href="/forgot-password" className="auth-forgot-link">
                    Forgot Password?
                  </Link>
                </div>
                <div className="auth-input-box">
                  <div className="auth-input-icon">
                    <Lock size={18} />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="auth-input-toggle"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember Me Option */}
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
                  Remember me for 30 days
                </span>
              </div>

              {/* Error Alert */}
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

              {/* Submit CTA Button */}
              <button
                type="submit"
                disabled={!isValid || isSubmitting}
                className="auth-submit-button"
              >
                {isSubmitting ? (
                  <>
                    <span className="auth-button-spinner" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Account</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {/* Footer Navigation */}
            <div className="auth-footer-nav">
              <p className="auth-footer-text">
                Don&apos;t have an account yet?{" "}
                <Link
                  href={redirectTarget ? `/signup?redirect=${encodeURIComponent(redirectTarget)}` : "/signup"}
                  className="auth-switch-link"
                >
                  Create Account (Get 50 Free Credits) &rarr;
                </Link>
              </p>
              <div className="auth-security-pill">
                <ShieldCheck size={14} color="#10b981" />
                <span>256-bit SSL Encrypted • Zero Data Sharing</span>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="auth-page-root" />}>
      <LoginForm />
    </Suspense>
  );
}
