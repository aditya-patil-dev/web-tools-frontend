"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  fetchProjectById,
  addProjectKeywords,
  deleteProjectKeyword,
  refreshProjectRankings,
  updateProjectSettings,
  sendProjectDigestEmail,
  ProjectDetailResponse,
  TrackedKeywordItem,
} from "@/lib/api/projects";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Globe,
  Plus,
  Trash2,
  ExternalLink,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  Crown,
  Zap,
  HelpCircle,
  MapPin,
  Video,
  ShieldCheck,
  RefreshCw,
  FileDown,
  Mail,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
  Minus,
  Search,
  Check,
  Layers,
  ArrowLeft,
} from "lucide-react";

export default function SingleProjectCommandCenter() {
  const params = useParams();
  const router = useRouter();
  const projectId = Number(params?.id);
  const { user, credits, isAuthenticated, refreshUser } = useAuth();

  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "keywords" | "audit" | "report" | "settings">("overview");

  // Add keyword state
  const [newKeywordInput, setNewKeywordInput] = useState("");
  const [isAddingKeyword, setIsAddingKeyword] = useState(false);

  // Rankings refresh state
  const [isRefreshingRank, setIsRefreshingRank] = useState(false);

  // Settings form state
  const [agencyName, setAgencyName] = useState("");
  const [reportTitle, setReportTitle] = useState("");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [alertEmail, setAlertEmail] = useState("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Email digest dispatch state
  const [isSendingDigest, setIsSendingDigest] = useState(false);
  const [digestSentMsg, setDigestSentMsg] = useState<string | null>(null);

  // Upgrade Modal
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);

  // Keyword search filter
  const [keywordFilter, setKeywordFilter] = useState("");

  async function loadProject() {
    if (!projectId || isNaN(projectId)) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchProjectById(projectId);
      setData(res);
      if (res?.project?.settings) {
        setAgencyName(res.project.settings.agencyName || "Fusiontools Enterprise SEO");
        setReportTitle(res.project.settings.reportTitle || "SEO Performance & Technical Audit Report");
        setEmailAlerts(res.project.settings.emailAlerts ?? true);
        setAlertEmail(res.project.settings.alertEmail || user?.email || "");
      }
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to load project details.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadProject();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, isAuthenticated]);

  async function handleAddKeywords(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeywordInput.trim()) return;

    const keywords = newKeywordInput
      .split(/[\n,]/)
      .map((k) => k.trim())
      .filter(Boolean);

    if (keywords.length === 0) return;

    setIsAddingKeyword(true);
    try {
      await addProjectKeywords(projectId, keywords);
      setNewKeywordInput("");
      await loadProject();
      if (isAuthenticated) await refreshUser();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to add keywords.");
    } finally {
      setIsAddingKeyword(false);
    }
  }

  async function handleDeleteKeyword(keywordId: number) {
    if (!confirm("Remove this keyword from tracking?")) return;
    try {
      await deleteProjectKeyword(projectId, keywordId);
      setData((prev) =>
        prev
          ? {
              ...prev,
              keywords: prev.keywords.filter((k) => k.id !== keywordId),
              project: {
                ...prev.project,
                tracked_keywords_count: Math.max(0, prev.project.tracked_keywords_count - 1),
              },
            }
          : prev
      );
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete keyword.");
    }
  }

  async function handleRefreshRankings() {
    setIsRefreshingRank(true);
    try {
      const res = await refreshProjectRankings(projectId);
      setData(res);
      if (isAuthenticated) await refreshUser();
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else {
        alert(err?.response?.data?.message || "Failed to refresh rankings.");
      }
    } finally {
      setIsRefreshingRank(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingSettings(true);
    setSettingsSuccess(false);
    try {
      const res = await updateProjectSettings(projectId, {
        agencyName,
        reportTitle,
        emailAlerts,
        alertEmail,
      });
      setData(res);
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to update settings.");
    } finally {
      setIsSavingSettings(false);
    }
  }

  async function handleSendDigest() {
    setIsSendingDigest(true);
    setDigestSentMsg(null);
    try {
      const res = await sendProjectDigestEmail(projectId, alertEmail || user?.email);
      setDigestSentMsg(`Digest summary successfully dispatched to ${res.to}!`);
      setTimeout(() => setDigestSentMsg(null), 4000);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to send email digest.");
    } finally {
      setIsSendingDigest(false);
    }
  }

  /**
   * Client-Side White-Label PDF Export Generator
   */
  function handleDownloadPDF() {
    if (!data) return;
    const doc = new jsPDF();
    const { project, keywords, latestAudit } = data;

    // Header Branding
    doc.setFillColor(16, 185, 129); // #10b981
    doc.rect(0, 0, 210, 28, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(agencyName || "Fusiontools Enterprise SEO", 14, 18);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 155, 18);

    // Report Title & Domain
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(reportTitle || "SEO Performance & Technical Audit Report", 14, 42);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(`Domain: ${project.domain_name} | Market: ${project.target_country.toUpperCase()} | Project: ${project.project_name}`, 14, 50);

    // Summary Metric Cards
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 58, 42, 26, 3, 3, "FD");
    doc.roundedRect(62, 58, 42, 26, 3, 3, "FD");
    doc.roundedRect(110, 58, 42, 26, 3, 3, "FD");
    doc.roundedRect(158, 58, 42, 26, 3, 3, "FD");

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("HEALTH SCORE", 18, 66);
    doc.text("AVG POSITION", 66, 66);
    doc.text("TOP 10 RANKINGS", 114, 66);
    doc.text("TOTAL KEYWORDS", 162, 66);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(16, 185, 129);
    doc.text(`${project.health_score}/100`, 18, 77);

    doc.setTextColor(15, 23, 42);
    doc.text(project.average_rank ? `#${project.average_rank}` : "N/A", 66, 77);

    const top10 = keywords.filter((k) => k.latest_rank !== null && k.latest_rank <= 10).length;
    doc.text(`${top10}`, 114, 77);
    doc.text(`${keywords.length}`, 162, 77);

    // Section 1: Tracked Keywords Table
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text("1. Google Search Ranking Positions", 14, 96);

    const tableRows = keywords.map((k) => [
      k.keyword,
      k.latest_rank !== null ? `#${k.latest_rank}` : ">100",
      k.previous_rank !== null ? `#${k.previous_rank}` : ">100",
      k.change > 0 ? `+${k.change}` : k.change,
      k.target_url || "—",
    ]);

    autoTable(doc, {
      startY: 102,
      head: [["Keyword", "Rank", "Prev", "Change", "Landing Page"]],
      body: tableRows,
      theme: "grid",
      headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: "bold" },
      styles: { fontSize: 9, cellPadding: 4 },
    });

    // Section 2: Technical Audit
    const finalY = (doc as any).lastAutoTable?.finalY || 180;
    if (finalY < 230) {
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("2. Technical Crawler Audit", 14, finalY + 14);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Target Crawled: https://${project.domain_name} | Health: ${latestAudit?.health_score || project.health_score}/100 | Total Issues: ${latestAudit?.total_issues ?? "None detected"}`,
        14,
        finalY + 22
      );
    }

    // Save PDF
    doc.save(`SEO_Report_${project.domain_name}_${new Date().toISOString().split("T")[0]}.pdf`);
  }

  if (isLoading) {
    return (
      <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "80px 20px", textAlign: "center", color: "var(--text-secondary, #64748b)" }}>
        <RefreshCw size={28} className="animate-spin" style={{ margin: "0 auto 14px", color: "#10b981" }} />
        <h3>Loading project command center...</h3>
      </div>
    );
  }

  if (!data || error) {
    return (
      <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "60px 20px" }}>
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center", background: "#ffffff", padding: 40, borderRadius: 16, border: "1px solid #e2e8f0" }}>
          <AlertTriangle size={36} style={{ color: "#ef4444", margin: "0 auto 12px" }} />
          <h2>Project Not Found</h2>
          <p style={{ color: "#64748b", marginBottom: 20 }}>{error || "The requested SEO project does not exist."}</p>
          <Link href="/seo/projects" style={{ padding: "10px 20px", borderRadius: 8, background: "#10b981", color: "#fff", textDecoration: "none", fontWeight: 600 }}>
            Back to Projects Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const { project, keywords, latestAudit } = data;
  const filteredKeywords = keywords.filter((k) =>
    k.keyword.toLowerCase().includes(keywordFilter.toLowerCase())
  );

  const top3 = keywords.filter((k) => k.latest_rank !== null && k.latest_rank <= 3).length;
  const top10 = keywords.filter((k) => k.latest_rank !== null && k.latest_rank <= 10).length;
  const gained = keywords.filter((k) => k.change > 0).length;
  const lost = keywords.filter((k) => k.change < 0).length;

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        {/* Back Link & Header */}
        <div style={{ marginBottom: 20 }}>
          <Link
            href="/seo/projects"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13,
              color: "var(--text-secondary, #64748b)",
              textDecoration: "none",
              marginBottom: 12,
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to All Projects</span>
          </Link>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Globe size={24} style={{ color: "#10b981" }} />
                <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary, #0f172a)", margin: 0 }}>
                  {project.domain_name}
                </h1>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6, background: "rgba(16, 185, 129, 0.1)", color: "#059669" }}>
                  {project.target_country.toUpperCase()}
                </span>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>
                  ({project.project_name})
                </span>
              </div>
              <p style={{ color: "var(--text-secondary, #64748b)", fontSize: 14, margin: "4px 0 0 0" }}>
                Continuous rank tracking, crawler health checks, and white-label reporting.
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <button
                onClick={handleRefreshRankings}
                disabled={isRefreshingRank}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid var(--border-color, #cbd5e1)",
                  background: "var(--bg-primary, #ffffff)",
                  color: "var(--text-primary, #0f172a)",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: isRefreshingRank ? "not-allowed" : "pointer",
                }}
              >
                <RefreshCw size={14} className={isRefreshingRank ? "animate-spin" : ""} />
                <span>{isRefreshingRank ? "Checking..." : "Refresh Rankings"}</span>
              </button>

              <Link
                href={`/seo/tools/site-audit`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 8,
                  border: "1px solid var(--border-color, #cbd5e1)",
                  background: "var(--bg-primary, #ffffff)",
                  color: "var(--text-primary, #0f172a)",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <ShieldCheck size={14} />
                <span>Run Site Audit</span>
              </Link>

              <button
                onClick={handleDownloadPDF}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "#ffffff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(16, 185, 129, 0.2)",
                }}
              >
                <FileDown size={14} />
                <span>Download Branded PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          style={{
            display: "flex",
            gap: 8,
            borderBottom: "1px solid var(--border-color, #e2e8f0)",
            marginBottom: 24,
            paddingBottom: 2,
          }}
        >
          {[
            { id: "overview", label: "Overview" },
            { id: "keywords", label: `Tracked Keywords (${keywords.length})` },
            { id: "audit", label: "Technical Audit" },
            { id: "report", label: "White-Label PDF & Digest" },
            { id: "settings", label: "Settings" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: "10px 18px",
                border: "none",
                background: "none",
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                color: activeTab === tab.id ? "#10b981" : "var(--text-secondary, #64748b)",
                borderBottom: activeTab === tab.id ? "2px solid #10b981" : "2px solid transparent",
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB 1: OVERVIEW ── */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* KPI Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Health Score</span>
                <div style={{ fontSize: 32, fontWeight: 800, color: project.health_score >= 80 ? "#10b981" : "#f59e0b", marginTop: 6 }}>
                  {project.health_score}/100
                </div>
                <span style={{ fontSize: 12, color: "var(--text-secondary, #94a3b8)" }}>Technical crawler index</span>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Average Position</span>
                <div style={{ fontSize: 32, fontWeight: 800, color: "var(--text-primary, #0f172a)", marginTop: 6 }}>
                  {project.average_rank ? `#${project.average_rank}` : "N/A"}
                </div>
                <span style={{ fontSize: 12, color: "var(--text-secondary, #94a3b8)" }}>Google organic rank</span>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Top 10 Rankings</span>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#3b82f6", marginTop: 6 }}>
                  {top10}
                </div>
                <span style={{ fontSize: 12, color: "var(--text-secondary, #94a3b8)" }}>Google Page 1 traffic</span>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Podium (Top 3)</span>
                <div style={{ fontSize: 32, fontWeight: 800, color: "#f59e0b", marginTop: 6 }}>
                  {top3}
                </div>
                <span style={{ fontSize: 12, color: "var(--text-secondary, #94a3b8)" }}>Highest CTR placements</span>
              </div>
            </div>

            {/* Quick Actions & Recent Movement */}
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
              {/* Movement Summary */}
              <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 16px 0", color: "var(--text-primary, #0f172a)" }}>
                  Search Movement & Watchlist
                </h3>
                <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#10b981", fontWeight: 600 }}>
                    <ArrowUp size={16} /> <span>{gained} Keywords Gained</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#ef4444", fontWeight: 600 }}>
                    <ArrowDown size={16} /> <span>{lost} Keywords Dropped</span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {keywords.slice(0, 5).map((kw) => (
                    <div
                      key={kw.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "10px 14px",
                        borderRadius: 8,
                        background: "var(--bg-secondary, #f8fafc)",
                        border: "1px solid var(--border-color, #e2e8f0)",
                        fontSize: 13,
                      }}
                    >
                      <strong style={{ color: "var(--text-primary, #0f172a)" }}>{kw.keyword}</strong>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontWeight: 700, color: "#10b981" }}>
                          {kw.latest_rank ? `#${kw.latest_rank}` : ">100"}
                        </span>
                        {kw.change > 0 ? (
                          <span style={{ color: "#10b981", fontWeight: 600, fontSize: 12 }}>+{kw.change}</span>
                        ) : kw.change < 0 ? (
                          <span style={{ color: "#ef4444", fontWeight: 600, fontSize: 12 }}>{kw.change}</span>
                        ) : (
                          <span style={{ color: "#94a3b8" }}>—</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Agency White-Label & Automation Card */}
              <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 12px 0", color: "var(--text-primary, #0f172a)" }}>
                  White-Label Agency Brand
                </h3>
                <div style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", lineHeight: 1.6, marginBottom: 16 }}>
                  Branded reports will be issued under:
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary, #0f172a)", marginTop: 4 }}>
                    {agencyName || "Fusiontools Enterprise SEO"}
                  </div>
                </div>

                <div style={{ padding: "12px 14px", borderRadius: 8, background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#065f46", fontSize: 13, fontWeight: 600 }}>
                    <Mail size={16} />
                    <span>Weekly Automated Digest</span>
                  </div>
                  <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", display: "block", marginTop: 4 }}>
                    Delivered to: {alertEmail || user?.email || "Configured email"}
                  </span>
                </div>

                <button
                  onClick={handleSendDigest}
                  disabled={isSendingDigest}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    width: "100%",
                    padding: "9px 14px",
                    borderRadius: 8,
                    border: "1px solid var(--border-color, #cbd5e1)",
                    background: "var(--bg-secondary, #f8fafc)",
                    color: "var(--text-primary, #0f172a)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: isSendingDigest ? "not-allowed" : "pointer",
                  }}
                >
                  <Mail size={14} />
                  <span>{isSendingDigest ? "Sending..." : "Send Test Digest Now"}</span>
                </button>
                {digestSentMsg && (
                  <div style={{ color: "#10b981", fontSize: 12, marginTop: 8, textAlign: "center" }}>
                    {digestSentMsg}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB 2: TRACKED KEYWORDS ── */}
        {activeTab === "keywords" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Add Keywords Bar */}
            <div
              style={{
                background: "var(--card-bg, #ffffff)",
                borderRadius: 14,
                border: "1px solid var(--border-color, #e2e8f0)",
                padding: 18,
                marginBottom: 20,
              }}
            >
              <form onSubmit={handleAddKeywords}>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <input
                    type="text"
                    value={newKeywordInput}
                    onChange={(e) => setNewKeywordInput(e.target.value)}
                    placeholder="Add keywords to project (comma or newline separated)..."
                    style={{
                      flex: "1 1 300px",
                      padding: "9px 14px",
                      borderRadius: 8,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 13,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      outline: "none",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isAddingKeyword || !newKeywordInput.trim()}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "9px 18px",
                      borderRadius: 8,
                      border: "none",
                      background: "#10b981",
                      color: "#ffffff",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: isAddingKeyword ? "not-allowed" : "pointer",
                    }}
                  >
                    <Plus size={15} />
                    <span>{isAddingKeyword ? "Adding..." : "Add Keywords"}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Filter & Table */}
            <div
              style={{
                background: "var(--card-bg, #ffffff)",
                borderRadius: 14,
                border: "1px solid var(--border-color, #e2e8f0)",
                overflow: "hidden",
              }}
            >
              <div style={{ padding: "12px 18px", borderBottom: "1px solid var(--border-color, #e2e8f0)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)" }}>
                  All Tracked Keywords ({filteredKeywords.length})
                </span>
                <input
                  type="text"
                  value={keywordFilter}
                  onChange={(e) => setKeywordFilter(e.target.value)}
                  placeholder="Filter keywords..."
                  style={{
                    padding: "5px 10px",
                    borderRadius: 6,
                    border: "1px solid var(--border-color, #cbd5e1)",
                    fontSize: 12,
                    outline: "none",
                    width: 180,
                  }}
                />
              </div>

              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--bg-secondary, #f8fafc)", borderBottom: "1px solid var(--border-color, #e2e8f0)" }}>
                    <th style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>Keyword</th>
                    <th style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)", width: 100, textAlign: "center" }}>Rank</th>
                    <th style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)", width: 100, textAlign: "center" }}>Change</th>
                    <th style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>SERP Features</th>
                    <th style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>Ranking URL</th>
                    <th style={{ padding: "12px 18px", width: 50, textAlign: "center" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKeywords.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: 32, textAlign: "center", color: "var(--text-secondary, #64748b)" }}>
                        No keywords tracked yet. Add keywords above to start monitoring positions.
                      </td>
                    </tr>
                  ) : (
                    filteredKeywords.map((k) => (
                      <tr key={k.id} style={{ borderBottom: "1px solid var(--border-color, #f1f5f9)" }}>
                        <td style={{ padding: "12px 18px", fontWeight: 600, color: "var(--text-primary, #0f172a)" }}>
                          {k.keyword}
                        </td>
                        <td style={{ padding: "12px 18px", textAlign: "center" }}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "3px 8px",
                              borderRadius: 6,
                              background: k.latest_rank && k.latest_rank <= 3 ? "rgba(16, 185, 129, 0.12)" : "#f1f5f9",
                              color: k.latest_rank && k.latest_rank <= 3 ? "#059669" : "#475569",
                              fontWeight: 700,
                            }}
                          >
                            {k.latest_rank ? `#${k.latest_rank}` : ">100"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 18px", textAlign: "center" }}>
                          {k.change > 0 ? (
                            <span style={{ color: "#10b981", fontWeight: 600, display: "inline-flex", alignItems: "center" }}>
                              <ArrowUp size={13} /> +{k.change}
                            </span>
                          ) : k.change < 0 ? (
                            <span style={{ color: "#ef4444", fontWeight: 600, display: "inline-flex", alignItems: "center" }}>
                              <ArrowDown size={13} /> {k.change}
                            </span>
                          ) : (
                            <span style={{ color: "#94a3b8" }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: "12px 18px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            {k.serp_features?.featuredSnippet && (
                              <span title="Featured Snippet" style={{ background: "#fef3c7", color: "#b45309", padding: "2px 6px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                                Snippet
                              </span>
                            )}
                            {k.serp_features?.peopleAlsoAsk && (
                              <span title="PAA accordion" style={{ background: "#e0e7ff", color: "#4338ca", padding: "2px 6px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                                PAA
                              </span>
                            )}
                            {k.serp_features?.localPack && (
                              <span title="Local Pack" style={{ background: "#dcfce7", color: "#15803d", padding: "2px 6px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>
                                Local
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: "12px 18px" }}>
                          {k.target_url ? (
                            <a href={k.target_url} target="_blank" rel="noreferrer" style={{ color: "#3b82f6", textDecoration: "none", fontSize: 12 }}>
                              {k.target_url}
                            </a>
                          ) : (
                            <span style={{ color: "#94a3b8" }}>—</span>
                          )}
                        </td>
                        <td style={{ padding: "12px 18px", textAlign: "center" }}>
                          <button
                            onClick={() => handleDeleteKeyword(k.id)}
                            style={{ border: "none", background: "none", cursor: "pointer", color: "#cbd5e1" }}
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* ── TAB 3: TECHNICAL AUDIT ── */}
        {activeTab === "audit" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text-primary, #0f172a)" }}>
                    Technical Site Crawler Findings
                  </h3>
                  <p style={{ color: "var(--text-secondary, #64748b)", fontSize: 14, margin: "4px 0 0 0" }}>
                    Automated recursive crawl inspecting HTTP response codes, Core Web Vitals, and meta tags.
                  </p>
                </div>

                <Link
                  href="/seo/tools/site-audit"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "9px 18px",
                    borderRadius: 8,
                    background: "#10b981",
                    color: "#ffffff",
                    fontSize: 13,
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <ShieldCheck size={16} />
                  <span>Launch Deep Crawler</span>
                </Link>
              </div>

              {latestAudit ? (
                <div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
                    <div style={{ padding: 16, borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)" }}>
                      <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)" }}>Health Score</span>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#10b981", marginTop: 4 }}>
                        {latestAudit.health_score}/100
                      </div>
                    </div>
                    <div style={{ padding: 16, borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)" }}>
                      <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)" }}>Pages Crawled</span>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "var(--text-primary, #0f172a)", marginTop: 4 }}>
                        {latestAudit.pages_crawled}
                      </div>
                    </div>
                    <div style={{ padding: 16, borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)" }}>
                      <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)" }}>Issues Discovered</span>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#ef4444", marginTop: 4 }}>
                        {latestAudit.total_issues}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary, #94a3b8)" }}>
                    Last audit completed: {new Date(latestAudit.created_at).toLocaleString()}
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: 30, color: "var(--text-secondary, #64748b)" }}>
                  <p>No site crawl reports found for this domain yet.</p>
                  <Link
                    href="/seo/tools/site-audit"
                    style={{
                      display: "inline-block",
                      marginTop: 8,
                      padding: "8px 16px",
                      borderRadius: 8,
                      background: "#10b981",
                      color: "#fff",
                      textDecoration: "none",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Run First Audit
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── TAB 4: WHITE-LABEL REPORT & DIGEST ── */}
        {activeTab === "report" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              {/* White-Label PDF Card */}
              <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  <FileDown size={20} style={{ color: "#10b981" }} />
                  <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-primary, #0f172a)" }}>
                    Client-Ready White-Label PDF
                  </h3>
                </div>
                <p style={{ color: "var(--text-secondary, #64748b)", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                  Generate a presentation-ready PDF report containing Google rankings, SERP feature breakdowns, and technical health crawl findings branded with your agency name.
                </p>

                <div style={{ padding: 14, borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)", marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", marginBottom: 4 }}>Agency Header:</div>
                  <strong style={{ fontSize: 14, color: "var(--text-primary, #0f172a)" }}>{agencyName}</strong>
                </div>

                <button
                  onClick={handleDownloadPDF}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "none",
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <FileDown size={16} />
                  <span>Download Branded PDF Report</span>
                </button>
              </div>

              {/* Automated Weekly Email Digest Card */}
              <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  <Mail size={20} style={{ color: "#3b82f6" }} />
                  <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-primary, #0f172a)" }}>
                    Automated Weekly Email Digest
                  </h3>
                </div>
                <p style={{ color: "var(--text-secondary, #64748b)", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                  Schedule automated weekly summaries sent directly to you or your client covering rank movements, top-performing keywords, and crawl warnings.
                </p>

                <div style={{ padding: 14, borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", border: "1px solid var(--border-color, #e2e8f0)", marginBottom: 20 }}>
                  <div style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", marginBottom: 4 }}>Recipient Email:</div>
                  <strong style={{ fontSize: 14, color: "var(--text-primary, #0f172a)" }}>{alertEmail || user?.email || "Not configured"}</strong>
                </div>

                <button
                  onClick={handleSendDigest}
                  disabled={isSendingDigest}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "1px solid var(--border-color, #cbd5e1)",
                    background: "var(--bg-primary, #ffffff)",
                    color: "var(--text-primary, #0f172a)",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: isSendingDigest ? "not-allowed" : "pointer",
                  }}
                >
                  <Mail size={16} />
                  <span>{isSendingDigest ? "Sending..." : "Dispatch Test Digest Email"}</span>
                </button>
                {digestSentMsg && (
                  <div style={{ color: "#10b981", fontSize: 13, marginTop: 10, fontWeight: 600 }}>
                    {digestSentMsg}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── TAB 5: SETTINGS ── */}
        {activeTab === "settings" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ background: "var(--card-bg, #ffffff)", borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)", padding: 24, maxWidth: 640 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 16px 0", color: "var(--text-primary, #0f172a)" }}>
                Project & Agency Settings
              </h3>

              <form onSubmit={handleSaveSettings}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                    Agency / Brand Name (Shows on PDF Reports)
                  </label>
                  <input
                    type="text"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 14,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      outline: "none",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                    Custom PDF Report Title
                  </label>
                  <input
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 14,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      outline: "none",
                    }}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                    Digest & Alert Recipient Email
                  </label>
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="client@company.com"
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: 8,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 14,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      outline: "none",
                    }}
                  />
                </div>

                {settingsSuccess && (
                  <div style={{ color: "#10b981", fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
                    Settings updated successfully!
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSavingSettings}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 8,
                    border: "none",
                    background: "#10b981",
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: isSavingSettings ? "not-allowed" : "pointer",
                  }}
                >
                  {isSavingSettings ? "Saving..." : "Save Settings"}
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Upgrade Modal */}
        <UpgradeModal
          isOpen={isUpgradeOpen}
          onClose={() => setIsUpgradeOpen(false)}
          requiredCredits={1}
          toolName="Project Intelligence & Reporting"
        />
      </div>
    </div>
  );
}
