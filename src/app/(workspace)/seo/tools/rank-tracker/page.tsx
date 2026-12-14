"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  startRankCheck,
  getRankCheckStatus,
  RankResultItem,
} from "@/lib/api/jobs";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import AuthPromptModal from "@/components/dialog/AuthPromptModal";
import {
  Search,
  Globe,
  TrendingUp,
  Award,
  ArrowUp,
  ArrowDown,
  Minus,
  ExternalLink,
  Sparkles,
  Layers,
  Download,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Video,
  MapPin,
  Zap,
  RefreshCw,
  Crown,
} from "lucide-react";

const SAMPLE_KEYWORDS = [
  "ecommerce platform",
  "best online store builder",
  "shopify alternatives",
  "how to start an online store",
  "sell products online free",
  "ecommerce shopping cart software",
  "online retail store tutorial",
];

const COUNTRY_OPTIONS = [
  { code: "us", label: "United States (US)" },
  { code: "gb", label: "United Kingdom (UK)" },
  { code: "ca", label: "Canada (CA)" },
  { code: "au", label: "Australia (AU)" },
  { code: "in", label: "India (IN)" },
  { code: "de", label: "Germany (DE)" },
  { code: "fr", label: "France (FR)" },
  { code: "sg", label: "Singapore (SG)" },
];

export default function RankTrackerPage() {
  const { credits, isAuthenticated, refreshUser } = useAuth();

  const [domainInput, setDomainInput] = useState("shopify.com");
  const [keywordsText, setKeywordsText] = useState(SAMPLE_KEYWORDS.join("\n"));
  const [country, setCountry] = useState("us");
  const [isTracking, setIsTracking] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [progressMsg, setProgressMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);

  // Result state
  const [report, setReport] = useState<{
    domain: string;
    results: RankResultItem[];
    averagePosition: number;
    top3Count: number;
    top10Count: number;
  } | null>(null);

  // Filter & Search
  const [searchFilter, setSearchFilter] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "top3" | "top10" | "page2" | "gained" | "lost">("all");

  const parsedKeywords = keywordsText
    .split(/[\n,]/)
    .map((k) => k.trim())
    .filter(Boolean);

  async function handleStartRankCheck(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!domainInput.trim() || parsedKeywords.length === 0) return;

    // Option A: If not authenticated, open the sleek signup/login modal directly
    if (!isAuthenticated) {
      setIsAuthPromptOpen(true);
      return;
    }

    setError(null);
    setIsTracking(true);
    setReport(null);
    setProgressMsg("Queuing search engine ranking queries...");

    try {
      const res = await startRankCheck(domainInput.trim(), parsedKeywords, country);
      setJobId(res.data.jobId);
      if (isAuthenticated) {
        await refreshUser();
      }
    } catch (err: any) {
      setIsTracking(false);
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else if (err?.response?.status === 401) {
        setIsAuthPromptOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to start rank check.");
      }
    }
  }

  // Polling rank check status
  useEffect(() => {
    if (!jobId || !isTracking) return;

    const interval = setInterval(async () => {
      try {
        const job = await getRankCheckStatus(jobId);
        if (job.status === "completed" && job.result) {
          setReport(job.result);
          setIsTracking(false);
          clearInterval(interval);
        } else if (job.status === "failed") {
          setError(job.error || "Rank check job failed.");
          setIsTracking(false);
          clearInterval(interval);
        } else {
          setProgressMsg("Scanning Google SERPs and SERP feature snippets...");
        }
      } catch (err) {
        console.error("Rank polling error:", err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [jobId, isTracking]);

  // Export CSV
  function handleExportCSV() {
    if (!report || !report.results.length) return;
    const headers = ["Keyword", "Domain", "Rank", "Previous Rank", "Change", "URL", "Featured Snippet", "People Also Ask", "Local Pack", "Video Carousel"];
    const rows = report.results.map((r) => [
      `"${r.keyword.replace(/"/g, '""')}"`,
      r.domain,
      r.rank !== null ? r.rank : ">100",
      r.previousRank !== null ? r.previousRank : ">100",
      r.change > 0 ? `+${r.change}` : r.change,
      `"${r.url || ""}"`,
      r.serpFeatures.featuredSnippet ? "Yes" : "No",
      r.serpFeatures.peopleAlsoAsk ? "Yes" : "No",
      r.serpFeatures.localPack ? "Yes" : "No",
      r.serpFeatures.videoCarousel ? "Yes" : "No",
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `rankings_${report.domain}_${country}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Filtered rows
  const filteredResults = (report?.results || []).filter((item) => {
    const matchesSearch = item.keyword.toLowerCase().includes(searchFilter.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === "top3") return item.rank !== null && item.rank <= 3;
    if (activeTab === "top10") return item.rank !== null && item.rank <= 10;
    if (activeTab === "page2") return item.rank !== null && item.rank > 10;
    if (activeTab === "gained") return item.change > 0;
    if (activeTab === "lost") return item.change < 0;
    return true;
  });

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {/* Breadcrumb & Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary, #64748b)", marginBottom: 8 }}>
            <span>SEO Intelligence Suite</span>
            <span>/</span>
            <span style={{ color: "#10b981", fontWeight: 600 }}>Rank Tracker & SERP Position Monitor</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", margin: 0, letterSpacing: "-0.02em" }}>
                Rank Tracking & SERP Intelligence
              </h1>
              <p style={{ color: "var(--text-secondary, #64748b)", marginTop: 6, fontSize: 15, margin: 0 }}>
                Monitor Google search ranking positions, movement deltas, and SERP rich feature snippets in real time.
              </p>
            </div>
            {isAuthenticated && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 20,
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.25)",
                  color: "#059669",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                <Sparkles size={16} />
                <span>Available Credits: {credits ?? "..."}</span>
              </div>
            )}
          </div>
        </div>

        {/* Input Card */}
        <div
          style={{
            background: "var(--card-bg, #ffffff)",
            borderRadius: 16,
            border: "1px solid var(--border-color, #e2e8f0)",
            padding: 24,
            boxShadow: "0 4px 12px -2px rgba(0,0,0,0.05)",
            marginBottom: 32,
          }}
        >
          <form onSubmit={handleStartRankCheck}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 240px", gap: 16, marginBottom: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                  Target Domain
                </label>
                <div style={{ position: "relative" }}>
                  <Globe size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. shopify.com or yourbrand.com"
                    style={{
                      width: "100%",
                      padding: "10px 14px 10px 42px",
                      borderRadius: 10,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      fontSize: 14,
                      outline: "none",
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                  Search Market / Country
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1px solid var(--border-color, #cbd5e1)",
                    background: "var(--bg-primary, #ffffff)",
                    color: "var(--text-primary, #0f172a)",
                    fontSize: 14,
                    outline: "none",
                    cursor: "pointer",
                  }}
                >
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)" }}>
                  Keywords to Track ({parsedKeywords.length} keywords entered, max 50 per check)
                </label>
                <button
                  type="button"
                  onClick={() => setKeywordsText(SAMPLE_KEYWORDS.join("\n"))}
                  style={{
                    fontSize: 12,
                    color: "#10b981",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 600,
                    textDecoration: "underline",
                  }}
                >
                  Reset to Sample Keywords
                </button>
              </div>
              <textarea
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Enter keywords separated by new lines or commas..."
                rows={4}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid var(--border-color, #cbd5e1)",
                  background: "var(--bg-primary, #ffffff)",
                  color: "var(--text-primary, #0f172a)",
                  fontSize: 13,
                  fontFamily: "monospace",
                  outline: "none",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
              <button
                type="submit"
                disabled={isTracking || !domainInput.trim() || parsedKeywords.length === 0}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 22px",
                  borderRadius: 10,
                  border: "none",
                  background: isTracking ? "#94a3b8" : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: isTracking ? "not-allowed" : "pointer",
                  boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
                  transition: "all 0.2s ease",
                }}
              >
                {isTracking ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Tracking Rankings...</span>
                  </>
                ) : (
                  <>
                    <TrendingUp size={16} />
                    <span>Track Google Rankings</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Tracking Progress */}
          {isTracking && (
            <div style={{ marginTop: 20, padding: 16, borderRadius: 10, background: "rgba(16, 185, 129, 0.06)", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <RefreshCw size={16} className="animate-spin" style={{ color: "#10b981" }} />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#065f46" }}>
                  {progressMsg}
                </span>
              </div>
              <div style={{ height: 6, borderRadius: 3, background: "#e2e8f0", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: "70%",
                    background: "linear-gradient(90deg, #10b981, #059669)",
                    borderRadius: 3,
                    animation: "pulse 1.5s infinite",
                  }}
                />
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div style={{ marginTop: 16, padding: 12, borderRadius: 10, background: "#fee2e2", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Section */}
        {report && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            {/* KPI Summary Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Average Position</span>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
                    <TrendingUp size={18} />
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", marginTop: 8 }}>
                  #{report.averagePosition > 0 ? report.averagePosition : "N/A"}
                </div>
                <div style={{ fontSize: 12, color: "#10b981", marginTop: 4, fontWeight: 500 }}>
                  Across {report.results.length} tracked keywords
                </div>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Top 3 Rankings</span>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(245, 158, 11, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#f59e0b" }}>
                    <Crown size={18} />
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", marginTop: 8 }}>
                  {report.top3Count}
                </div>
                <div style={{ fontSize: 12, color: "#f59e0b", marginTop: 4, fontWeight: 500 }}>
                  High CTR podium positions
                </div>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Page 1 (Top 10)</span>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(59, 130, 246, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6" }}>
                    <Award size={18} />
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", marginTop: 8 }}>
                  {report.top10Count}
                </div>
                <div style={{ fontSize: 12, color: "#3b82f6", marginTop: 4, fontWeight: 500 }}>
                  Keywords driving organic traffic
                </div>
              </div>

              <div style={{ background: "var(--card-bg, #ffffff)", padding: 20, borderRadius: 14, border: "1px solid var(--border-color, #e2e8f0)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)", fontWeight: 500 }}>Tracked Domain</span>
                  <div style={{ width: 34, height: 34, borderRadius: 8, background: "rgba(100, 116, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
                    <Globe size={18} />
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary, #0f172a)", marginTop: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {report.domain}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", marginTop: 4 }}>
                  Market: {country.toUpperCase()} (Google Index)
                </div>
              </div>
            </div>

            {/* Filter Tabs & Search Bar */}
            <div
              style={{
                background: "var(--card-bg, #ffffff)",
                borderRadius: 14,
                border: "1px solid var(--border-color, #e2e8f0)",
                padding: 16,
                marginBottom: 20,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              {/* Tab Pills */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[
                  { id: "all", label: `All (${report.results.length})` },
                  { id: "top3", label: `Top 3 (${report.top3Count})` },
                  { id: "top10", label: `Top 10 (${report.top10Count})` },
                  { id: "page2", label: `Page 2+ (${report.results.filter((r) => r.rank !== null && r.rank > 10).length})` },
                  { id: "gained", label: `Gained (${report.results.filter((r) => r.change > 0).length})` },
                  { id: "lost", label: `Dropped (${report.results.filter((r) => r.change < 0).length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      border: "none",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      background: activeTab === tab.id ? "#10b981" : "var(--bg-secondary, #f1f5f9)",
                      color: activeTab === tab.id ? "#ffffff" : "var(--text-secondary, #64748b)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search & Export */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ position: "relative" }}>
                  <Search size={15} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filter keywords..."
                    style={{
                      padding: "6px 12px 6px 32px",
                      borderRadius: 8,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 13,
                      outline: "none",
                      width: 170,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                    }}
                  />
                </div>

                <button
                  onClick={handleExportCSV}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 14px",
                    borderRadius: 8,
                    border: "1px solid var(--border-color, #cbd5e1)",
                    background: "var(--bg-primary, #ffffff)",
                    color: "var(--text-primary, #0f172a)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <Download size={15} />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Keyword Rankings Table */}
            <div
              style={{
                background: "var(--card-bg, #ffffff)",
                borderRadius: 14,
                border: "1px solid var(--border-color, #e2e8f0)",
                overflow: "hidden",
                boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "var(--bg-secondary, #f8fafc)", borderBottom: "1px solid var(--border-color, #e2e8f0)" }}>
                    <th style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>Keyword</th>
                    <th style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)", width: 110, textAlign: "center" }}>
                      Current Rank
                    </th>
                    <th style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)", width: 100, textAlign: "center" }}>
                      Change
                    </th>
                    <th style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>SERP Features</th>
                    <th style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-secondary, #475569)" }}>Ranking URL</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredResults.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: 32, textAlign: "center", color: "var(--text-secondary, #64748b)" }}>
                        No keywords match your selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredResults.map((item, idx) => {
                      const rank = item.rank;
                      let badgeBg = "#f1f5f9";
                      let badgeColor = "#64748b";

                      if (rank !== null && rank <= 3) {
                        badgeBg = "rgba(16, 185, 129, 0.12)";
                        badgeColor = "#059669";
                      } else if (rank !== null && rank <= 10) {
                        badgeBg = "rgba(59, 130, 246, 0.12)";
                        badgeColor = "#2563eb";
                      } else if (rank !== null && rank <= 50) {
                        badgeBg = "rgba(245, 158, 11, 0.12)";
                        badgeColor = "#d97706";
                      }

                      return (
                        <tr
                          key={idx}
                          style={{
                            borderBottom: "1px solid var(--border-color, #f1f5f9)",
                            transition: "background 0.15s ease",
                          }}
                        >
                          <td style={{ padding: "14px 18px", fontWeight: 600, color: "var(--text-primary, #0f172a)" }}>
                            {item.keyword}
                          </td>
                          <td style={{ padding: "14px 18px", textAlign: "center" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "4px 10px",
                                borderRadius: 6,
                                background: badgeBg,
                                color: badgeColor,
                                fontWeight: 700,
                                fontSize: 13,
                              }}
                            >
                              {rank !== null ? `#${rank}` : ">100"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 18px", textAlign: "center" }}>
                            {item.change > 0 ? (
                              <span style={{ color: "#10b981", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 2 }}>
                                <ArrowUp size={14} /> +{item.change}
                              </span>
                            ) : item.change < 0 ? (
                              <span style={{ color: "#ef4444", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 2 }}>
                                <ArrowDown size={14} /> {item.change}
                              </span>
                            ) : (
                              <span style={{ color: "#94a3b8", display: "inline-flex", alignItems: "center" }}>
                                <Minus size={14} />
                              </span>
                            )}
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                              {item.serpFeatures.featuredSnippet && (
                                <span
                                  title="Featured Snippet position"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    padding: "3px 8px",
                                    borderRadius: 6,
                                    background: "#fef3c7",
                                    color: "#b45309",
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  <Zap size={12} /> Snippet
                                </span>
                              )}
                              {item.serpFeatures.peopleAlsoAsk && (
                                <span
                                  title="People Also Ask question accordion"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    padding: "3px 8px",
                                    borderRadius: 6,
                                    background: "#e0e7ff",
                                    color: "#4338ca",
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  <HelpCircle size={12} /> PAA
                                </span>
                              )}
                              {item.serpFeatures.localPack && (
                                <span
                                  title="Google Map Local 3-Pack"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    padding: "3px 8px",
                                    borderRadius: 6,
                                    background: "#dcfce7",
                                    color: "#15803d",
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  <MapPin size={12} /> Local Pack
                                </span>
                              )}
                              {item.serpFeatures.videoCarousel && (
                                <span
                                  title="Video Carousel SERP feature"
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    padding: "3px 8px",
                                    borderRadius: 6,
                                    background: "#fee2e2",
                                    color: "#b91c1c",
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  <Video size={12} /> Video
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: "14px 18px" }}>
                            {item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  color: "#3b82f6",
                                  textDecoration: "none",
                                  maxWidth: 320,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                <span>{item.url}</span>
                                <ExternalLink size={13} />
                              </a>
                            ) : (
                              <span style={{ color: "#94a3b8" }}>—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>

      {/* Paywall Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        requiredCredits={10}
        toolName="Rank Tracker & SERP Intelligence"
      />

      {/* Guest Auth Prompt Modal */}
      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        toolName="Rank Tracker & SERP Intelligence"
        actionTitle={`Track Keywords for "${domainInput || "Your Domain"}"`}
        description="Create your free account to track Google rankings daily across desktop and mobile, monitor rich SERP snippets, and get 50 free credits."
        redirectUrl="/seo/tools/rank-tracker"
      />
    </div>
  );
}
