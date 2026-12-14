"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AppLink from "@/components/common/AppLink";
import InvoiceModal from "@/components/dialog/InvoiceModal";
import { useAuth } from "@/context/AuthContext";
import {
  fetchAccountProfile,
  updateAccountProfile,
  changePassword,
  fetchInvoices,
  AccountProfileResponse,
  InvoiceItem,
} from "@/lib/api/account";
import {
  User,
  CreditCard,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Lock,
  Building2,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  ArrowUpRight,
  ShieldCheck,
  Receipt,
  HelpCircle,
} from "lucide-react";

type TabKey = "profile" | "business" | "plan" | "invoices";

export default function AccountPage() {
  const router = useRouter();
  const { user: authUser, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>("profile");
  const [profileData, setProfileData] = useState<AccountProfileResponse | null>(null);
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);

  const [loading, setLoading] = useState<boolean>(true);

  // Form states for Personal Profile
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileMessage, setProfileMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form states for Business & Billing
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [billingEmail, setBillingEmail] = useState("");
  const [billingPhone, setBillingPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");
  const [savingBusiness, setSavingBusiness] = useState<boolean>(false);
  const [businessMessage, setBusinessMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Form states for Password Change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Invoice modal state
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);

  // Load account profile & data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [profileRes, invoicesRes] = await Promise.all([
        fetchAccountProfile().catch(() => null),
        fetchInvoices().catch(() => []),
      ]);

      if (profileRes) {
        setProfileData(profileRes);
        setFullName(profileRes.user.full_name || "");
        setPhoneNumber(profileRes.user.phone_number || "");
        setCompanyName(profileRes.billingProfile?.company_name || "");
        setGstin(profileRes.billingProfile?.gstin || "");
        setBillingEmail(profileRes.billingProfile?.billing_email || profileRes.user.email || "");
        setBillingPhone(profileRes.billingProfile?.billing_phone || profileRes.user.phone_number || "");
        setAddressLine1(profileRes.billingProfile?.address_line1 || "");
        setAddressLine2(profileRes.billingProfile?.address_line2 || "");
        setCity(profileRes.billingProfile?.city || "");
        setState(profileRes.billingProfile?.state || "");
        setPostalCode(profileRes.billingProfile?.postal_code || "");
        setCountry(profileRes.billingProfile?.country || "India");
      } else if (authUser) {
        setFullName(authUser.full_name || "");
        setPhoneNumber(authUser.phone_number || "");
        setBillingEmail(authUser.email || "");
      }

      setInvoices(invoicesRes || []);
    } catch (err) {
      console.error("Error loading account data:", err);
    } finally {
      setLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    } else if (!authLoading) {
      router.replace("/login?redirect=/account");
    }
  }, [isAuthenticated, authLoading, loadData, router]);

  // Handle Personal Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      const res = await updateAccountProfile({
        full_name: fullName,
        phone_number: phoneNumber,
      });

      setProfileMessage({ text: res.message || "Profile updated successfully!", type: "success" });
      await refreshUser();
    } catch (err: any) {
      setProfileMessage({
        text: err?.response?.data?.message || err?.message || "Failed to update profile",
        type: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle Business & Billing Details Save
  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBusiness(true);
    setBusinessMessage(null);

    try {
      const res = await updateAccountProfile({
        company_name: companyName,
        gstin,
        billing_email: billingEmail,
        billing_phone: billingPhone,
        address_line1: addressLine1,
        address_line2: addressLine2,
        city,
        state,
        postal_code: postalCode,
        country,
      });

      setBusinessMessage({ text: res.message || "Business billing details updated successfully!", type: "success" });
    } catch (err: any) {
      setBusinessMessage({
        text: err?.response?.data?.message || err?.message || "Failed to update business details",
        type: "error",
      });
    } finally {
      setSavingBusiness(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: "New passwords do not match", type: "error" });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage({ text: "New password must be at least 6 characters long", type: "error" });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      setPasswordMessage({ text: res.message || "Password changed successfully!", type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPasswordMessage({
        text: err?.response?.data?.message || err?.message || "Failed to change password",
        type: "error",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  // If visitor is not authenticated yet
  if (!authLoading && !isAuthenticated) {
    return (
      <div style={{ minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
        <div style={{ maxWidth: "460px", width: "100%", textAlign: "center", background: "var(--card-bg, #ffffff)", border: "1px solid var(--border-color, #e2e8f0)", borderRadius: "16px", padding: "40px 30px" }}>
          <div style={{ width: "54px", height: "54px", borderRadius: "50%", background: "rgba(255, 107, 53, 0.1)", color: "#ff6b35", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Lock size={26} />
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: 800, marginBottom: "8px", color: "var(--text-primary)" }}>
            Sign In Required
          </h2>
          <p style={{ fontSize: "14px", color: "var(--text-secondary)", marginBottom: "24px" }}>
            Please sign in to view your customer account, billing profile, Razorpay receipts, and workspace.
          </p>
          <AppLink
            href="/login?redirect=/account"
            style={{
              display: "inline-block",
              width: "100%",
              padding: "12px 20px",
              background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
              color: "#ffffff",
              borderRadius: "10px",
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "14px",
            }}
          >
            Sign In to Your Account
          </AppLink>
        </div>
      </div>
    );
  }

  const activePlan = profileData?.subscription?.plan || {
    name: "Free Starter",
    code: "free_starter",
    price_amount: 0,
    price_currency: "INR",
    included_credits: 50,
  };

  return (
    <div style={{ padding: "32px 36px", maxWidth: "1240px", width: "100%", margin: "0 auto" }}>
      {/* ── Top Header Banner ── */}
      <div
        style={{
          background: "var(--bg-surface, #ffffff)",
          border: "1px solid var(--border-color, #e2e8f0)",
          borderRadius: "16px",
          padding: "28px 24px 0",
          boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
          marginBottom: "24px",
        }}
      >
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "20px" }}>
            {/* Left: User Identity */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                  color: "#ffffff",
                  fontSize: "22px",
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 14px rgba(255, 107, 53, 0.25)",
                }}
              >
                {fullName?.charAt(0).toUpperCase() || authUser?.full_name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <h1 style={{ fontSize: "22px", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
                    {fullName || authUser?.full_name || "My Account"}
                  </h1>
                  <span
                    style={{
                      background: "rgba(255, 107, 53, 0.12)",
                      color: "#ff6b35",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: "12px",
                    }}
                  >
                    {activePlan.name}
                  </span>
                </div>
                <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "3px" }}>
                  {profileData?.user?.email || authUser?.email} · Workspace ID #{profileData?.workspace?.id || (authUser as any)?.workspace?.id || 1}
                </div>
              </div>
            </div>

            {/* Right: Credits Balance & Upgrade CTA */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  padding: "8px 16px",
                  background: "var(--card-bg, #ffffff)",
                  border: "1px solid var(--border-color, #e2e8f0)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    background: "rgba(255, 107, 53, 0.12)",
                    color: "#ff6b35",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Sparkles size={16} />
                </div>
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase" }}>
                    Available Credits
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 800, color: "var(--text-primary)" }}>
                    {profileData?.creditBalance ?? 0}
                  </div>
                </div>
              </div>

              <AppLink
                href="/pricing"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 16px",
                  background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                  color: "#ffffff",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "13px",
                  textDecoration: "none",
                  boxShadow: "0 4px 12px rgba(255, 107, 53, 0.2)",
                }}
              >
                <span>Upgrade / Top-Up</span>
                <ArrowUpRight size={14} />
              </AppLink>
            </div>
          </div>

          {/* ── Tabs Navigation Bar ── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "24px",
              borderBottom: "1px solid var(--border-color, #e2e8f0)",
              overflowX: "auto",
            }}
          >
            {[
              { key: "profile", label: "My Profile", icon: <User size={16} /> },
              { key: "business", label: "Business & Billing", icon: <Building2 size={16} /> },
              { key: "plan", label: "Plan & Subscription", icon: <CreditCard size={16} /> },
              { key: "invoices", label: `Invoices & Receipts (${invoices.length})`, icon: <FileText size={16} /> },
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as TabKey)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 18px",
                    fontSize: "13.5px",
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? "#ff6b35" : "var(--text-secondary)",
                    background: "none",
                    border: "none",
                    borderBottom: isActive ? "2.5px solid #ff6b35" : "2.5px solid transparent",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    transition: "all 0.15s ease",
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Main Content Container ── */}
      <div style={{ width: "100%", margin: "0 auto" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--text-secondary)" }}>
            <RefreshCw size={28} className="animate-spin" style={{ margin: "0 auto 12px", color: "#ff6b35" }} />
            <p style={{ fontSize: "14px" }}>Loading your account information...</p>
          </div>
        ) : (
          <>
            {/* ══════════════════════════════════════════════════════
                TAB 1: MY PROFILE (Personal details & security)
            ══════════════════════════════════════════════════════ */}
            {activeTab === "profile" && (
              <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "24px" }}>
                {/* Left Column: Personal Profile Form */}
                <form
                  onSubmit={handleSaveProfile}
                  style={{
                    background: "var(--card-bg, #ffffff)",
                    borderRadius: "16px",
                    border: "1px solid var(--border-color, #e2e8f0)",
                    padding: "28px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(255, 107, 53, 0.1)", color: "#ff6b35", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <User size={18} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                        Personal Information
                      </h3>
                      <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)" }}>
                        Manage your user identity, contact details, and account credentials.
                      </p>
                    </div>
                  </div>

                  {profileMessage && (
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: "8px",
                        marginBottom: "18px",
                        fontSize: "13px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        background: profileMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
                        color: profileMessage.type === "success" ? "#065f46" : "#991b1b",
                        border: `1px solid ${profileMessage.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                      }}
                    >
                      {profileMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      <span>{profileMessage.text}</span>
                    </div>
                  )}

                  {/* Basic Profile Inputs */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aditya Sharma"
                        required
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Email Address (Account ID)
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type="email"
                          value={profileData?.user?.email || authUser?.email || ""}
                          disabled
                          style={{
                            width: "100%",
                            padding: "9px 12px",
                            borderRadius: "8px",
                            border: "1px solid var(--border-color, #e2e8f0)",
                            fontSize: "13.5px",
                            background: "#f1f5f9",
                            color: "#64748b",
                            cursor: "not-allowed",
                          }}
                        />
                        <span
                          style={{
                            position: "absolute",
                            right: "10px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            fontSize: "11px",
                            fontWeight: 700,
                            color: "#059669",
                            display: "flex",
                            alignItems: "center",
                            gap: "3px",
                          }}
                        >
                          <CheckCircle2 size={13} /> Verified
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: "24px" }}>
                    <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--border-color, #cbd5e1)",
                        fontSize: "13.5px",
                        outline: "none",
                        background: "var(--input-bg, #ffffff)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "11px 22px",
                      background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 700,
                      cursor: savingProfile ? "not-allowed" : "pointer",
                      opacity: savingProfile ? 0.7 : 1,
                    }}
                  >
                    {savingProfile ? "Saving Profile..." : "Save Profile Details"}
                  </button>
                </form>

                {/* Right Column: Password & Account Security */}
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                  <form
                    onSubmit={handleChangePassword}
                    style={{
                      background: "var(--card-bg, #ffffff)",
                      borderRadius: "16px",
                      border: "1px solid var(--border-color, #e2e8f0)",
                      padding: "24px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
                      <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Lock size={17} />
                      </div>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "var(--text-primary)" }}>
                          Change Password
                        </h3>
                        <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)" }}>
                          Ensure your account uses a secure password.
                        </p>
                      </div>
                    </div>

                    {passwordMessage && (
                      <div
                        style={{
                          padding: "8px 12px",
                          borderRadius: "8px",
                          marginBottom: "14px",
                          fontSize: "12.5px",
                          background: passwordMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
                          color: passwordMessage.type === "success" ? "#065f46" : "#991b1b",
                          border: `1px solid ${passwordMessage.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                        }}
                      >
                        {passwordMessage.text}
                      </div>
                    )}

                    <div style={{ marginBottom: "12px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>
                        New Password
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={6}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: "16px" }}>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "4px" }}>
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={6}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingPassword}
                      style={{
                        width: "100%",
                        padding: "9px",
                        background: "#0f172a",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: savingPassword ? "not-allowed" : "pointer",
                      }}
                    >
                      {savingPassword ? "Updating Password..." : "Update Password"}
                    </button>
                  </form>

                  {/* Account Summary Card */}
                  <div
                    style={{
                      background: "var(--card-bg, #ffffff)",
                      borderRadius: "16px",
                      border: "1px solid var(--border-color, #e2e8f0)",
                      padding: "20px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                      <ShieldCheck size={18} color="#059669" />
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                        Account Security Status
                      </span>
                    </div>
                    <div style={{ fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                      <div>• Role: <strong>{profileData?.user?.role || "user"}</strong></div>
                      <div>• Joined: <strong>{new Date(profileData?.user?.created_at || Date.now()).toLocaleDateString()}</strong></div>
                      <div>• Email Verification: <strong>Completed (OTP Verified)</strong></div>
                      <div>• Data Encryption: <strong>256-bit SSL/TLS Protected</strong></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════
                TAB 2: BUSINESS & BILLING (Company, GSTIN, Address)
            ══════════════════════════════════════════════════════ */}
            {activeTab === "business" && (
              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "24px" }}>
                {/* Left Column: Business & GST Billing Form */}
                <form
                  onSubmit={handleSaveBusiness}
                  style={{
                    background: "var(--card-bg, #ffffff)",
                    borderRadius: "16px",
                    border: "1px solid var(--border-color, #e2e8f0)",
                    padding: "28px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: "rgba(255, 107, 53, 0.1)", color: "#ff6b35", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Building2 size={18} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                        Business & GST Billing Profile
                      </h3>
                      <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)" }}>
                        These details are printed on all official Razorpay tax receipts & GST invoices.
                      </p>
                    </div>
                  </div>

                  {businessMessage && (
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: "8px",
                        marginBottom: "18px",
                        fontSize: "13px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        background: businessMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
                        color: businessMessage.type === "success" ? "#065f46" : "#991b1b",
                        border: `1px solid ${businessMessage.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                      }}
                    >
                      {businessMessage.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                      <span>{businessMessage.text}</span>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Company / Business Name
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Fusion Corp LLP"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="e.g. 27ABCDE1234F1Z5"
                        maxLength={15}
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          fontFamily: "monospace",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Billing Invoice Email
                      </label>
                      <input
                        type="email"
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        placeholder="e.g. accounts@mycompany.com"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Billing Phone Number
                      </label>
                      <input
                        type="tel"
                        value={billingPhone}
                        onChange={(e) => setBillingPhone(e.target.value)}
                        placeholder="e.g. +91 98765 00000"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                      Registered Address Line 1
                    </label>
                    <input
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      placeholder="Suite, Building, Street address"
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--border-color, #cbd5e1)",
                        fontSize: "13.5px",
                        outline: "none",
                        background: "var(--input-bg, #ffffff)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                      Address Line 2 (Optional)
                    </label>
                    <input
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      placeholder="Area, Landmark, District"
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--border-color, #cbd5e1)",
                        fontSize: "13.5px",
                        outline: "none",
                        background: "var(--input-bg, #ffffff)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "20px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        State
                      </label>
                      <input
                        type="text"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                        PIN Code
                      </label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="Postal code"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: "13.5px",
                          outline: "none",
                          background: "var(--input-bg, #ffffff)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: "24px" }}>
                    <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "6px" }}>
                      Country
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Country"
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid var(--border-color, #cbd5e1)",
                        fontSize: "13.5px",
                        outline: "none",
                        background: "var(--input-bg, #ffffff)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingBusiness}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "11px 22px",
                      background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      fontSize: "14px",
                      fontWeight: 700,
                      cursor: savingBusiness ? "not-allowed" : "pointer",
                      opacity: savingBusiness ? 0.7 : 1,
                    }}
                  >
                    {savingBusiness ? "Saving Details..." : "Save Business & Billing Details"}
                  </button>
                </form>

                {/* Right Column: Invoicing Info & Benefits */}
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                  <div
                    style={{
                      background: "var(--card-bg, #ffffff)",
                      borderRadius: "16px",
                      border: "1px solid var(--border-color, #e2e8f0)",
                      padding: "24px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                      <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(5, 150, 105, 0.1)", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Receipt size={18} />
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "var(--text-primary)" }}>
                          GST & Tax Invoicing
                        </h4>
                        <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)" }}>
                          Tax compliant for Indian business entities.
                        </p>
                      </div>
                    </div>

                    <ul style={{ margin: "0 0 16px", paddingLeft: "18px", fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.7 }}>
                      <li>
                        <strong>Input Tax Credit (ITC):</strong> Providing a valid GSTIN allows you to claim 18% GST credit on business subscriptions.
                      </li>
                      <li>
                        <strong>Automated Receipts:</strong> Your Company Name and GSTIN are automatically stamped on all invoice PDFs.
                      </li>
                      <li>
                        <strong>Separate Billing Contact:</strong> Send purchase receipts directly to your finance or accounts team.
                      </li>
                    </ul>

                    <div style={{ borderTop: "1px dashed var(--border-color, #e2e8f0)", paddingTop: "14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "12.5px", color: "var(--text-secondary)" }}>Have previous purchases?</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("invoices")}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ff6b35",
                          fontWeight: 700,
                          fontSize: "12.5px",
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        View Invoices →
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "rgba(255, 107, 53, 0.05)",
                      borderRadius: "16px",
                      border: "1px dashed rgba(255, 107, 53, 0.3)",
                      padding: "20px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", color: "#ff6b35", fontWeight: 700, fontSize: "13.5px" }}>
                      <HelpCircle size={16} /> Need Custom Enterprise Invoicing?
                    </div>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                      If your enterprise requires custom PO (Purchase Order) numbers, vendor registration, or reverse charge invoices, contact support at <strong>support@fusiontools.com</strong>.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════
                TAB 3: PLAN & SUBSCRIPTION
            ══════════════════════════════════════════════════════ */}
            {activeTab === "plan" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <div
                  style={{
                    background: "var(--card-bg, #ffffff)",
                    borderRadius: "16px",
                    border: "1px solid var(--border-color, #e2e8f0)",
                    padding: "32px",
                    display: "grid",
                    gridTemplateColumns: "1.2fr 1fr",
                    gap: "32px",
                  }}
                >
                  <div>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(255, 107, 53, 0.1)", color: "#ff6b35", padding: "4px 10px", borderRadius: "16px", fontSize: "12px", fontWeight: 700, marginBottom: "12px" }}>
                      <CheckCircle2 size={14} /> ACTIVE MEMBERSHIP
                    </div>
                    <h2 style={{ fontSize: "28px", fontWeight: 800, color: "var(--text-primary)", margin: "0 0 8px" }}>
                      {activePlan.name}
                    </h2>
                    <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: "0 0 20px" }}>
                      {activePlan.code === "agency_monthly"
                        ? "Unlimited power for marketing teams and digital agencies with white-label reports."
                        : activePlan.code === "pro_monthly"
                        ? "Full SEO power for freelance marketers, bloggers, and growing businesses."
                        : "Ideal for beginners testing keyword research and light SEO audits."}
                    </p>

                    <div style={{ display: "flex", alignItems: "baseline", gap: "6px", marginBottom: "20px" }}>
                      <span style={{ fontSize: "36px", fontWeight: 900, color: "var(--text-primary)" }}>
                        ₹{activePlan.price_amount}
                      </span>
                      <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                        / {activePlan.billing_interval || "month"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                      <AppLink
                        href="/pricing"
                        style={{
                          padding: "11px 20px",
                          background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                          color: "#ffffff",
                          borderRadius: "10px",
                          fontWeight: 700,
                          fontSize: "13.5px",
                          textDecoration: "none",
                        }}
                      >
                        Change / Upgrade Plan
                      </AppLink>
                      <AppLink
                        href="/pricing"
                        style={{
                          padding: "11px 20px",
                          background: "var(--bg-secondary, #f1f5f9)",
                          color: "var(--text-primary)",
                          borderRadius: "10px",
                          fontWeight: 600,
                          fontSize: "13.5px",
                          textDecoration: "none",
                        }}
                      >
                        Buy Credit Top-Up
                      </AppLink>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "var(--bg-secondary, #f8fafc)",
                      borderRadius: "12px",
                      padding: "24px",
                      border: "1px solid var(--border-color, #e2e8f0)",
                    }}
                  >
                    <h4 style={{ margin: "0 0 16px", fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                      Included Plan Quotas
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13.5px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed var(--border-color, #e2e8f0)", paddingBottom: "8px" }}>
                        <span style={{ color: "var(--text-secondary)" }}>Monthly Credits:</span>
                        <strong style={{ color: "#ff6b35" }}>{activePlan.included_credits} Credits</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed var(--border-color, #e2e8f0)", paddingBottom: "8px" }}>
                        <span style={{ color: "var(--text-secondary)" }}>Keyword Research:</span>
                        <strong>Included</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed var(--border-color, #e2e8f0)", paddingBottom: "8px" }}>
                        <span style={{ color: "var(--text-secondary)" }}>Domain Intelligence:</span>
                        <strong>Included</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px dashed var(--border-color, #e2e8f0)", paddingBottom: "8px" }}>
                        <span style={{ color: "var(--text-secondary)" }}>Web Tools (25+ Suite):</span>
                        <strong>Unlimited Access</strong>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ color: "var(--text-secondary)" }}>GST Invoices:</span>
                        <strong>Instant Download</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════
                TAB 4: INVOICES & RECEIPTS
            ══════════════════════════════════════════════════════ */}
            {activeTab === "invoices" && (
              <div
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: "16px",
                  border: "1px solid var(--border-color, #e2e8f0)",
                  overflow: "hidden",
                }}
              >
                <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color, #e2e8f0)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                      Payment Invoices & Receipts
                    </h3>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--text-secondary)" }}>
                      Official tax receipts for all Razorpay purchases with GST breakdown.
                    </p>
                  </div>
                </div>

                {invoices.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "60px 20px" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#f1f5f9", color: "#94a3b8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                      <FileText size={22} />
                    </div>
                    <h4 style={{ margin: "0 0 6px", fontSize: "15px", color: "var(--text-primary)" }}>No Invoices Yet</h4>
                    <p style={{ margin: "0 0 18px", fontSize: "13px", color: "var(--text-secondary)" }}>
                      When you purchase credit packs or subscribe to Pro/Agency plans, your invoices will appear here.
                    </p>
                    <AppLink
                      href="/pricing"
                      style={{
                        display: "inline-block",
                        padding: "8px 16px",
                        background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                        color: "#fff",
                        borderRadius: "8px",
                        fontSize: "13px",
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      Explore Plans
                    </AppLink>
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                      <thead>
                        <tr style={{ background: "var(--bg-secondary, #f8fafc)", textAlign: "left", borderBottom: "1px solid var(--border-color, #e2e8f0)" }}>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)" }}>Invoice #</th>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)" }}>Date</th>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)" }}>Plan / Item</th>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)" }}>Amount</th>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)" }}>Status</th>
                          <th style={{ padding: "12px 20px", fontWeight: 700, color: "var(--text-secondary)", textAlign: "right" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map((inv) => (
                          <tr key={inv.id} style={{ borderBottom: "1px solid var(--border-color, #e2e8f0)" }}>
                            <td style={{ padding: "14px 20px", fontWeight: 700, fontFamily: "monospace", color: "var(--text-primary)" }}>
                              {inv.invoice_number}
                            </td>
                            <td style={{ padding: "14px 20px", color: "var(--text-secondary)" }}>
                              {new Date(inv.created_at).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td style={{ padding: "14px 20px", fontWeight: 600, color: "var(--text-primary)" }}>
                              {inv.plan_name}
                            </td>
                            <td style={{ padding: "14px 20px", fontWeight: 700, color: "var(--text-primary)" }}>
                              ₹{inv.amount_paid.toFixed(2)}
                            </td>
                            <td style={{ padding: "14px 20px" }}>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  background: "#ecfdf5",
                                  color: "#059669",
                                  padding: "2px 8px",
                                  borderRadius: "12px",
                                  fontSize: "11.5px",
                                  fontWeight: 700,
                                }}
                              >
                                <CheckCircle2 size={12} /> {inv.status.toUpperCase()}
                              </span>
                            </td>
                            <td style={{ padding: "14px 20px", textAlign: "right" }}>
                              <button
                                type="button"
                                onClick={() => setSelectedInvoice(inv)}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  padding: "6px 12px",
                                  background: "rgba(255, 107, 53, 0.1)",
                                  color: "#ff6b35",
                                  border: "1px solid rgba(255, 107, 53, 0.2)",
                                  borderRadius: "6px",
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                }}
                              >
                                <FileText size={13} />
                                <span>View / Print Receipt</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Invoice Modal for Viewing & Printing Tax Receipt */}
      <InvoiceModal
        invoice={selectedInvoice}
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
