"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  fetchPlans,
  createOrder,
  verifyPayment,
  PlanItem,
} from "@/lib/api/billing";
import { loadRazorpayScript } from "@/lib/razorpay";
import {
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  Layers,
  ArrowRight,
  TrendingUp,
  Award,
} from "lucide-react";

export default function PricingPage() {
  const router = useRouter();
  const { user, credits, isAuthenticated, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<"subscriptions" | "credit_packs">("subscriptions");
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const fetched = await fetchPlans();
        setPlans(fetched);
      } catch (err) {
        console.warn("Failed to load dynamic plans, using fallback matrix", err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  async function handleCheckout(planCode: string) {
    if (!isAuthenticated) {
      router.push(`/signup?redirect=/pricing`);
      return;
    }

    setProcessingPlan(planCode);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const order = await createOrder(planCode);

      // Handle Simulated/Sandbox mode (when Razorpay keys aren't set in production yet)
      if (order.isSimulated) {
        const simRes = await verifyPayment({
          razorpay_order_id: order.orderId,
          razorpay_payment_id: `pay_sim_${Date.now()}`,
          razorpay_signature: "simulated_signature",
          plan_code: planCode,
        });

        await refreshUser();
        setSuccessMessage(simRes.message || "Plan updated successfully!");
        setProcessingPlan(null);
        return;
      }

      // Live Razorpay Checkout
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setErrorMessage("Failed to load Razorpay payment SDK. Please disable ad-blockers and try again.");
        setProcessingPlan(null);
        return;
      }

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Fusiontools SEO Suite",
        description: `Upgrade to ${order.plan.name}`,
        order_id: order.orderId,
        prefill: {
          name: user?.full_name || "",
          email: user?.email || "",
          contact: user?.phone_number || "",
        },
        theme: {
          color: "#ff6b35",
        },
        handler: async function (response: any) {
          try {
            const verifyRes = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan_code: planCode,
            });

            await refreshUser();
            setSuccessMessage(verifyRes.message || "Payment verified! Your account is upgraded.");
          } catch (verErr: any) {
            setErrorMessage(verErr?.response?.data?.message || "Payment verification failed.");
          } finally {
            setProcessingPlan(null);
          }
        },
        modal: {
          ondismiss: function () {
            setProcessingPlan(null);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || "Failed to initiate payment.");
      setProcessingPlan(null);
    }
  }

  const subscriptions = plans.filter((p) => p.plan_type === "subscription");
  const creditPacks = plans.filter((p) => p.plan_type === "credit_pack");

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "60px 20px" }}>
      <div style={{ maxWidth: "1140px", margin: "0 auto" }}>
        
        {/* Header Section */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "6px 14px",
                background: "rgba(255, 107, 53, 0.1)",
                color: "#ff6b35",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "14px",
              }}
            >
              <Sparkles size={15} /> Transparent SaaS Pricing
            </span>
            <h1 style={{ fontSize: "38px", fontWeight: 800, color: "var(--text-primary, #0f172a)", marginBottom: "12px", letterSpacing: "-0.02em" }}>
              Scale Your Organic Traffic with Precision
            </h1>
            <p style={{ fontSize: "17px", color: "var(--text-secondary, #64748b)", maxWidth: "680px", margin: "0 auto", lineHeight: 1.6 }}>
              Start with <strong>50 free credits</strong>. Upgrade to unlocked rank tracking, recursive site audits, and deep competitor search volumes.
            </p>
          </motion.div>

          {/* User Current Balance Notification */}
          {isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                background: "#ffffff",
                border: "1px solid var(--border-primary, #e2e8f0)",
                borderRadius: "30px",
                padding: "8px 20px",
                marginTop: "20px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
                fontSize: "14px",
              }}
            >
              <span>Logged in as <strong>{user?.full_name}</strong></span>
              <span style={{ color: "var(--border-primary, #cbd5e1)" }}>|</span>
              <span style={{ color: "#ff6b35", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                <Zap size={15} /> {credits} Credits Available
              </span>
            </motion.div>
          )}

          {/* Tab Switcher */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: "32px" }}>
            <div
              style={{
                display: "inline-flex",
                background: "var(--bg-primary, #ffffff)",
                padding: "4px",
                borderRadius: "12px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab("subscriptions")}
                style={{
                  padding: "10px 24px",
                  borderRadius: "8px",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: activeTab === "subscriptions" ? "#ff6b35" : "transparent",
                  color: activeTab === "subscriptions" ? "#ffffff" : "var(--text-secondary, #64748b)",
                }}
              >
                Monthly Plans
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("credit_packs")}
                style={{
                  padding: "10px 24px",
                  borderRadius: "8px",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: activeTab === "credit_packs" ? "#ff6b35" : "transparent",
                  color: activeTab === "credit_packs" ? "#ffffff" : "var(--text-secondary, #64748b)",
                }}
              >
                Credit Top-Ups (No Expiry)
              </button>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                maxWidth: "600px",
                margin: "0 auto 30px",
                padding: "14px 20px",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                color: "#059669",
                borderRadius: "10px",
                textAlign: "center",
                fontWeight: 600,
              }}
            >
              ✓ {successMessage}
            </motion.div>
          )}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                maxWidth: "600px",
                margin: "0 auto 30px",
                padding: "14px 20px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#dc2626",
                borderRadius: "10px",
                textAlign: "center",
                fontWeight: 600,
              }}
            >
              ✕ {errorMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Tab 1: Subscriptions Grid ── */}
        {activeTab === "subscriptions" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "28px",
              marginBottom: "60px",
            }}
          >
            {/* Free Starter */}
            <div
              style={{
                background: "var(--bg-primary, #ffffff)",
                borderRadius: "16px",
                padding: "32px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                display: "flex",
                flexDirection: "column",
                position: "relative",
              }}
            >
              <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>Free Starter</h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", minHeight: "42px" }}>
                Perfect for hobbyists and individual bloggers trying out SEO tools.
              </p>

              <div style={{ margin: "24px 0" }}>
                <span style={{ fontSize: "40px", fontWeight: 800 }}>₹0</span>
                <span style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px" }}> / month</span>
              </div>

              <div style={{ padding: "10px 14px", background: "#f8fafc", borderRadius: "8px", marginBottom: "24px", fontSize: "13px", fontWeight: 600 }}>
                ⚡ 50 Free Monthly Credits
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: "12px", flexGrow: 1 }}>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> 5 Daily keyword research queries
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> Google Autocomplete & Intent classification
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> 1 Domain Project & 10 Tracked Keywords
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> SERP Snippet Simulator
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center", opacity: 0.45 }}>
                  ✕ Recursive 1,000-page site crawl
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center", opacity: 0.45 }}>
                  ✕ White-label PDF audit export
                </li>
              </ul>

              <Link
                href={isAuthenticated ? "/seo/tools/keyword-research" : "/signup"}
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "12px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "14px",
                  textDecoration: "none",
                  background: "#f1f5f9",
                  color: "#0f172a",
                }}
              >
                {isAuthenticated ? "Current Default Plan" : "Get Started Free"}
              </Link>
            </div>

            {/* Pro Marketer (Featured) */}
            <div
              style={{
                background: "var(--bg-primary, #ffffff)",
                borderRadius: "16px",
                padding: "32px",
                border: "2px solid #ff6b35",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                boxShadow: "0 12px 30px rgba(255, 107, 53, 0.1)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-13px",
                  right: "24px",
                  background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 800,
                  padding: "4px 12px",
                  borderRadius: "12px",
                  letterSpacing: "0.05em",
                }}
              >
                MOST POPULAR
              </div>

              <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>Pro Marketer</h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", minHeight: "42px" }}>
                Built for professional SEOs, agencies, and high-growth businesses.
              </p>

              <div style={{ margin: "24px 0" }}>
                <span style={{ fontSize: "40px", fontWeight: 800 }}>₹999</span>
                <span style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px" }}> / month</span>
              </div>

              <div style={{ padding: "10px 14px", background: "rgba(255, 107, 53, 0.1)", color: "#ff6b35", borderRadius: "8px", marginBottom: "24px", fontSize: "13px", fontWeight: 700 }}>
                ⚡ 1,000 Monthly Credits (Refreshes Every Month)
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: "12px", flexGrow: 1 }}>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>150 Daily Searches</strong> (Volume, KD, CPC)
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>200 Tracked Keywords</strong> (Daily Google rank check)
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>1,000-Page Technical Site Audit</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>Competitor Traffic & Domain Overlap</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>White-Label PDF Audit Reports</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> CSV & Excel Bulk Data Export
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleCheckout("pro_monthly")}
                disabled={processingPlan === "pro_monthly"}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "13px",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "14px",
                  border: "none",
                  cursor: "pointer",
                  background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                  color: "#ffffff",
                  boxShadow: "0 4px 14px rgba(255, 107, 53, 0.3)",
                }}
              >
                {processingPlan === "pro_monthly" ? "Connecting to Razorpay..." : "Upgrade to Pro →"}
              </button>
            </div>

            {/* Agency Suite */}
            <div
              style={{
                background: "var(--bg-primary, #ffffff)",
                borderRadius: "16px",
                padding: "32px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                display: "flex",
                flexDirection: "column",
                position: "relative",
              }}
            >
              <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>Agency Suite</h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", minHeight: "42px" }}>
                Unleash power across multiple client domains with multi-seat teams.
              </p>

              <div style={{ margin: "24px 0" }}>
                <span style={{ fontSize: "40px", fontWeight: 800 }}>₹2,999</span>
                <span style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px" }}> / month</span>
              </div>

              <div style={{ padding: "10px 14px", background: "#f8fafc", borderRadius: "8px", marginBottom: "24px", fontSize: "13px", fontWeight: 600 }}>
                ⚡ 5,000 Monthly Credits
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: "12px", flexGrow: 1 }}>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>1,000 Daily searches</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>1,000 Tracked Keywords</strong> across 15 projects
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>10,000-page deep site crawl</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>5 Team Workspace Members</strong>
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> Priority Queue Crawling Workers
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> Dedicated Account Manager
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleCheckout("agency_monthly")}
                disabled={processingPlan === "agency_monthly"}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "13px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  cursor: "pointer",
                  background: "#0f172a",
                  color: "#ffffff",
                }}
              >
                {processingPlan === "agency_monthly" ? "Connecting to Razorpay..." : "Upgrade to Agency Suite"}
              </button>
            </div>
          </div>
        )}

        {/* ── Tab 2: Credit Packs Grid ── */}
        {activeTab === "credit_packs" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "28px",
              maxWidth: "800px",
              margin: "0 auto 60px",
            }}
          >
            {/* 250 Pack */}
            <div
              style={{
                background: "var(--bg-primary, #ffffff)",
                borderRadius: "16px",
                padding: "32px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>250 Credit Top-Up</h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", minHeight: "42px" }}>
                Perfect for ad-hoc website audits and deep keyword list expansions.
              </p>

              <div style={{ margin: "24px 0" }}>
                <span style={{ fontSize: "40px", fontWeight: 800 }}>₹499</span>
                <span style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px" }}> one-time</span>
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: "12px", flexGrow: 1 }}>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>250 Credits</strong> added instantly
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>Never expires</strong> — use anytime
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> Valid for all SEO tools and PDF exports
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleCheckout("credit_pack_250")}
                disabled={processingPlan === "credit_pack_250"}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "13px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "14px",
                  border: "none",
                  cursor: "pointer",
                  background: "#0f172a",
                  color: "#ffffff",
                }}
              >
                {processingPlan === "credit_pack_250" ? "Connecting to Razorpay..." : "Buy 250 Credits"}
              </button>
            </div>

            {/* 1000 Pack */}
            <div
              style={{
                background: "var(--bg-primary, #ffffff)",
                borderRadius: "16px",
                padding: "32px",
                border: "2px solid #ff6b35",
                display: "flex",
                flexDirection: "column",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-13px",
                  right: "24px",
                  background: "#ff6b35",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 800,
                  padding: "4px 12px",
                  borderRadius: "12px",
                }}
              >
                BEST VALUE
              </div>

              <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>1,000 Credit Top-Up</h3>
              <p style={{ fontSize: "14px", color: "var(--text-secondary, #64748b)", minHeight: "42px" }}>
                Highest value bulk bundle at just ₹1.50 per credit.
              </p>

              <div style={{ margin: "24px 0" }}>
                <span style={{ fontSize: "40px", fontWeight: 800 }}>₹1,499</span>
                <span style={{ color: "var(--text-secondary, #64748b)", fontSize: "14px" }}> one-time</span>
              </div>

              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: "12px", flexGrow: 1 }}>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>1,000 Credits</strong> added instantly
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>25% Discount</strong> vs smaller pack
                </li>
                <li style={{ display: "flex", gap: "10px", fontSize: "14px", alignItems: "center" }}>
                  <Check size={16} color="#059669" /> <strong>Never expires</strong>
                </li>
              </ul>

              <button
                type="button"
                onClick={() => handleCheckout("credit_pack_1000")}
                disabled={processingPlan === "credit_pack_1000"}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "13px",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "14px",
                  border: "none",
                  cursor: "pointer",
                  background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                  color: "#ffffff",
                }}
              >
                {processingPlan === "credit_pack_1000" ? "Connecting to Razorpay..." : "Buy 1,000 Credits"}
              </button>
            </div>
          </div>
        )}

        {/* Security & Guarantee Trust Bar */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "20px",
            background: "var(--bg-primary, #ffffff)",
            borderRadius: "16px",
            padding: "28px",
            border: "1px solid var(--border-primary, #e2e8f0)",
            marginBottom: "60px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <ShieldCheck size={32} color="#ff6b35" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px" }}>Razorpay Encrypted</div>
              <div style={{ fontSize: "13px", color: "var(--text-secondary, #64748b)" }}>
                PCI-DSS Level 1 256-bit secure checkout
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <Award size={32} color="#059669" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px" }}>Cancel Anytime</div>
              <div style={{ fontSize: "13px", color: "var(--text-secondary, #64748b)" }}>
                No long-term lock-in, cancel with 1 click
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <TrendingUp size={32} color="#6366f1" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px" }}>Real Google Data</div>
              <div style={{ fontSize: "13px", color: "var(--text-secondary, #64748b)" }}>
                Enterprise wholesale SERP & backlink metrics
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div style={{ maxWidth: "760px", margin: "0 auto" }}>
          <h2 style={{ fontSize: "26px", fontWeight: 800, textAlign: "center", marginBottom: "30px" }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[
              {
                q: "How do credits work in Fusiontools?",
                a: "Credits are used when running high-compute SEO queries. For example, generating keyword ideas costs 1 credit, auditing a full URL for technical SEO costs 2 credits, and tracking rank daily costs 1 credit per keyword. When you sign up, you receive 50 free credits.",
              },
              {
                q: "What payment methods does Razorpay support?",
                a: "Razorpay supports all major credit/debit cards (Visa, MasterCard, RuPay), UPI (Google Pay, PhonePe, Paytm), Netbanking across 50+ banks, and international cards.",
              },
              {
                q: "Do unused credits expire?",
                a: "Monthly plan credits refresh at the start of each billing cycle. One-time credit top-up packs never expire and stay in your workspace balance indefinitely.",
              },
              {
                q: "Can I add team members to my workspace?",
                a: "Yes! The Agency Suite includes 5 team member seats, allowing your colleagues to share credits, projects, and site audits under a single centralized billing account.",
              },
            ].map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    background: "var(--bg-primary, #ffffff)",
                    borderRadius: "10px",
                    border: "1px solid var(--border-primary, #e2e8f0)",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    style={{
                      width: "100%",
                      padding: "16px 20px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontWeight: 600,
                      fontSize: "15px",
                      color: "var(--text-primary, #0f172a)",
                    }}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: "0 20px 18px", fontSize: "14px", color: "var(--text-secondary, #64748b)", lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
