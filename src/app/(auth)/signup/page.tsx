"use client";

import Link from "next/link";
import { Suspense, useMemo, useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Gift,
  AlertCircle,
  Star,
  Check,
  KeyRound,
  RotateCcw,
  Edit3,
} from "lucide-react";

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/seo/tools/keyword-research";
  const { sendSignupOtp, verifySignupOtp, resendSignupOtp } = useAuth();

  // Multi-step state: "form" | "otp"
  const [step, setStep] = useState<"form" | "otp">("form");

  // Step 1: User details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Step 2: 6-digit OTP code state
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [isResending, setIsResending] = useState(false);

  // Common UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Cooldown countdown timer for Resend OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus first OTP box when entering OTP step
  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    }
  }, [step]);

  const isValidForm = useMemo(() => {
    const nameOk = fullName.trim().length >= 2;
    const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
    const passOk = password.trim().length >= 6;
    return nameOk && emailOk && passOk && agreed;
  }, [fullName, email, password, agreed]);

  const isOtpComplete = useMemo(() => {
    return otpDigits.every((d) => d.length === 1);
  }, [otpDigits]);

  // ── Step 1 Handler: Request OTP via email ───────────────────────────────────
  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!agreed) {
      setError("Please accept the Terms of Service & Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await sendSignupOtp({
        full_name: fullName.trim(),
        email: email.trim(),
        password: password.trim(),
        phone_number: phone.trim() || undefined,
      });

      if (!result.success) {
        setError(result.message || "Failed to send verification code. Please try again.");
        return;
      }

      setStep("otp");
      setResendCooldown(60);
      setSuccessMsg(`Verification code sent to ${email.trim()}`);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Step 2 Handler: OTP Input change & auto-advance ─────────────────────────
  function handleOtpChange(index: number, value: string) {
    // Only accept numeric characters
    const cleaned = value.replace(/\D/g, "");

    // Handle paste of multiple digits
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      const newDigits = [...otpDigits];
      pasted.forEach((char, i) => {
        newDigits[i] = char;
      });
      setOtpDigits(newDigits);
      const nextIdx = Math.min(pasted.length, 5);
      otpInputRefs.current[nextIdx]?.focus();

      // If full 6 digits pasted, trigger verification immediately
      if (pasted.length === 6) {
        verifyOtpCode(newDigits.join(""));
      }
      return;
    }

    const newDigits = [...otpDigits];
    newDigits[index] = cleaned.slice(-1);
    setOtpDigits(newDigits);

    // Auto-focus next input
    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when 6th digit is typed
    if (cleaned && index === 5) {
      const fullCode = newDigits.join("");
      if (fullCode.length === 6) {
        verifyOtpCode(fullCode);
      }
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  }

  // ── Step 2 Handler: Verify OTP code ─────────────────────────────────────────
  async function verifyOtpCode(codeToVerify?: string) {
    const code = codeToVerify || otpDigits.join("");
    if (code.length < 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const result = await verifySignupOtp(email.trim(), code);

      if (!result.success) {
        setError(result.message || "Invalid verification code. Please check and try again.");
        return;
      }

      setSuccessMsg("Email verified! 50 welcome credits granted. Launching workspace...");
      setTimeout(() => {
        router.push(redirectTarget);
      }, 1000);
    } catch {
      setError("Something went wrong while verifying. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Resend OTP Handler ──────────────────────────────────────────────────────
  async function handleResendOtp() {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);
    setError(null);

    try {
      const res = await resendSignupOtp(email.trim());
      if (res.success) {
        setResendCooldown(60);
        setOtpDigits(["", "", "", "", "", ""]);
        setSuccessMsg(`Fresh verification code sent to ${email.trim()}`);
        otpInputRefs.current[0]?.focus();
      } else {
        setError(res.message || "Failed to resend code. Please try again.");
      }
    } catch {
      setError("Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="auth-page-root">
      <div className="auth-split-wrapper">
        {/* ── Left Showcase Column (Desktop) ────────────────────── */}
        <section className="auth-showcase-side" aria-label="Benefits Overview">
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
                <Gift size={14} />
                <span>50 Free Welcome Credits</span>
              </div>

              <h1 className="auth-showcase-title">
                Start accelerating your SEO &amp;{" "}
                <span className="gradient-text">digital growth today.</span>
              </h1>

              <p className="auth-showcase-subtitle">
                Create your account in 30 seconds with email verification. No credit card required. Get instant access
                to keyword intelligence, meta builders, and 50+ fast web utilities.
              </p>
            </motion.div>

            {/* Feature Highlights */}
            <div className="auth-showcase-features">
              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <Gift size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>50 Free Credits Instantly</h4>
                  <p>Granted immediately upon OTP verification to run live searches &amp; audits.</p>
                </div>
              </div>

              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <Zap size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>50+ Cloud &amp; In-Browser Tools</h4>
                  <p>Full suite of image optimizers, document converters, and SEO analyzers.</p>
                </div>
              </div>

              <div className="auth-feature-row">
                <div className="auth-feature-icon-box">
                  <ShieldCheck size={20} />
                </div>
                <div className="auth-feature-text">
                  <h4>100% Free Forever Tier</h4>
                  <p>No credit card required. Upgrade only when your business scales.</p>
                </div>
              </div>
            </div>

            {/* Quick Stat Bar */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 12,
                maxWidth: 520,
                padding: "16px",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: 14,
              }}
            >
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#ff8c5a" }}>50+</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Ready Tools</div>
              </div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#ffffff" }}>1.2M+</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Requests Run</div>
              </div>
              <div>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#10b981" }}>99.9%</div>
                <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Reliability</div>
              </div>
            </div>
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
                Join <strong>10,000+</strong> smart creators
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
              {step === "otp" ? (
                <button
                  type="button"
                  onClick={() => {
                    setStep("form");
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="auth-back-link"
                >
                  <ArrowLeft size={14} />
                  <span>Edit Details</span>
                </button>
              ) : (
                <Link href="/" className="auth-back-link">
                  <ArrowLeft size={14} />
                  <span>Back to Home</span>
                </Link>
              )}

              {/* Mobile Brand Logo */}
              <div className="auth-mobile-logo-wrap">
                <Link href="/" className="auth-mobile-logo">
                  <span className="auth-brand-dot" style={{ width: 8, height: 8 }} />
                  <span>Fusion</span>Tools
                </Link>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════
                STEP 1: ACCOUNT DETAILS FORM
            ══════════════════════════════════════════════════════════ */}
            {step === "form" && (
              <>
                {/* Header Block */}
                <div className="auth-header-wrap">
                  <h2 className="auth-header-title">Create Account</h2>
                  <p className="auth-header-subtitle">
                    Get started today and claim your 50 free credits with email verification.
                  </p>
                </div>

                {/* Celebratory Perk Pill */}
                <div className="auth-perk-banner">
                  <div className="auth-perk-icon-wrap">
                    <Sparkles size={18} />
                  </div>
                  <div className="auth-perk-info">
                    <div className="auth-perk-badge-text">
                      <span>50 Free Welcome Credits Included</span>
                    </div>
                    <p className="auth-perk-sub">
                      Full instant access to Keyword Research, SERP intent &amp; 50+ web utilities.
                    </p>
                  </div>
                </div>

                {/* Sign Up Form */}
                <form onSubmit={handleSendOtp} className="auth-form-fields">
                  {/* Full Name */}
                  <div className="auth-field-group">
                    <label htmlFor="fullName" className="auth-label">
                      Full Name
                    </label>
                    <div className="auth-input-box">
                      <div className="auth-input-icon">
                        <User size={18} />
                      </div>
                      <input
                        id="fullName"
                        type="text"
                        placeholder="Aditya Patil"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="auth-input"
                        autoComplete="name"
                        required
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Work or Personal Email */}
                  <div className="auth-field-group">
                    <label htmlFor="email" className="auth-label">
                      Work or Personal Email
                    </label>
                    <div className="auth-input-box">
                      <div className="auth-input-icon">
                        <Mail size={18} />
                      </div>
                      <input
                        id="email"
                        type="email"
                        placeholder="name@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="auth-input"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="auth-field-group">
                    <div className="auth-field-label-row">
                      <label htmlFor="password" className="auth-label">
                        Password
                      </label>
                      {password.length > 0 && (
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: password.length >= 6 ? "#10b981" : "#f59e0b",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            fontWeight: 600,
                          }}
                        >
                          {password.length >= 6 ? (
                            <>
                              <Check size={13} /> Minimum 6 characters met
                            </>
                          ) : (
                            `${password.length}/6 characters`
                          )}
                        </span>
                      )}
                    </div>
                    <div className="auth-input-box">
                      <div className="auth-input-icon">
                        <Lock size={18} />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="auth-input"
                        autoComplete="new-password"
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

                  {/* Phone (Optional) */}
                  <div className="auth-field-group">
                    <label htmlFor="phone" className="auth-label">
                      Phone Number <span style={{ opacity: 0.6, fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <div className="auth-input-box">
                      <div className="auth-input-icon">
                        <Phone size={18} />
                      </div>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="auth-input"
                        autoComplete="tel"
                      />
                    </div>
                  </div>

                  {/* Terms Checkbox */}
                  <div className="auth-checkbox-row">
                    <label className="auth-custom-checkbox">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                      />
                    </label>
                    <span className="auth-checkbox-label">
                      I agree to the{" "}
                      <Link href="/pages/terms" target="_blank" rel="noopener noreferrer">
                        Terms of Service
                      </Link>{" "}
                      &amp;{" "}
                      <Link href="/pages/privacy" target="_blank" rel="noopener noreferrer">
                        Privacy Policy
                      </Link>
                    </span>
                  </div>

                  {/* Error Message */}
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
                    disabled={!isValidForm || isSubmitting}
                    className="auth-submit-button"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="auth-button-spinner" />
                        <span>Sending Verification Code...</span>
                      </>
                    ) : (
                      <>
                        <span>Continue &amp; Verify Email</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            {/* ══════════════════════════════════════════════════════════
                STEP 2: 6-DIGIT EMAIL OTP VERIFICATION
            ══════════════════════════════════════════════════════════ */}
            {step === "otp" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                {/* Header Block */}
                <div className="auth-header-wrap" style={{ textAlign: "center" }}>
                  <div className="auth-otp-icon-wrap">
                    <KeyRound size={26} />
                  </div>
                  <h2 className="auth-header-title">Verify Your Email</h2>
                  <p className="auth-header-subtitle" style={{ maxWidth: 360, margin: "0 auto" }}>
                    We sent a 6-digit confirmation code to:
                  </p>
                  <div>
                    <div className="otp-email-pill">
                      <span>{email}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setStep("form");
                          setError(null);
                        }}
                        className="otp-email-edit-btn"
                        title="Edit email address"
                      >
                        <Edit3 size={13} style={{ marginRight: 3 }} />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Success Announcement */}
                <AnimatePresence>
                  {successMsg && (
                    <motion.div
                      className="auth-alert-success"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      role="status"
                      style={{ marginBottom: "16px", justifyContent: "center" }}
                    >
                      <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                      <span>{successMsg}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 6-Digit Boxes Container */}
                <div className="otp-boxes-container">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`otp-digit-field ${digit ? "has-digit" : ""}`}
                      aria-label={`Digit ${idx + 1} of verification code`}
                    />
                  ))}
                </div>

                <p className="otp-hint-text">
                  Enter the 6 numbers from your email or paste the full code
                </p>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      className="auth-alert-error"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      role="alert"
                      style={{ marginBottom: "16px" }}
                    >
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Verify Action Button */}
                <button
                  type="button"
                  onClick={() => verifyOtpCode()}
                  disabled={!isOtpComplete || isSubmitting}
                  className="auth-submit-button"
                  style={{ width: "100%", marginBottom: "18px" }}
                >
                  {isSubmitting ? (
                    <>
                      <span className="auth-button-spinner" />
                      <span>Verifying &amp; Provisioning...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify &amp; Launch Workspace</span>
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>

                {/* Resend OTP Bar */}
                <div style={{ textAlign: "center", fontSize: "13px", color: "#64748b" }}>
                  {resendCooldown > 0 ? (
                    <span>
                      Didn&apos;t receive code? Resend in{" "}
                      <strong style={{ color: "#ff6b35", fontWeight: 700 }}>
                        {resendCooldown}s
                      </strong>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isResending}
                      className="otp-email-edit-btn"
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: isResending ? "not-allowed" : "pointer",
                      }}
                    >
                      <RotateCcw size={14} className={isResending ? "animate-spin" : ""} style={{ marginRight: 6 }} />
                      <span>{isResending ? "Sending New Code..." : "Resend Verification Code"}</span>
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Footer Navigation */}
            <div className="auth-footer-nav">
              <p className="auth-footer-text">
                Already have an account?{" "}
                <Link
                  href={redirectTarget !== "/seo/tools/keyword-research" ? `/login?redirect=${encodeURIComponent(redirectTarget)}` : "/login"}
                  className="auth-switch-link"
                >
                  Sign In &rarr;
                </Link>
              </p>
              <div className="auth-security-pill">
                <ShieldCheck size={14} color="#10b981" />
                <span>No credit card required • Cancel anytime</span>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="auth-page-root" />}>
      <SignUpForm />
    </Suspense>
  );
}
