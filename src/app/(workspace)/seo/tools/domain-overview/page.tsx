"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  fetchDomainOverview,
  DomainOverviewReport,
} from "@/lib/api/seo-tools";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import AuthPromptModal from "@/components/dialog/AuthPromptModal";
import {
  Search,
  Globe,
  TrendingUp,
  Award,
  Link2,
  ExternalLink,
  Users,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function DomainOverviewPage() {
  const { user, credits, isAuthenticated, refreshUser } = useAuth();

  const [domainInput, setDomainInput] = useState("shopify.com");
  const [country, setCountry] = useState("us");
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<DomainOverviewReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"keywords" | "pages" | "competitors">("keywords");
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);

  // Auto-fill & auto-resume if returned with ?domain=... after login
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlDomain = params.get("domain");
      if (urlDomain) {
        setDomainInput(urlDomain);
        if (params.get("autostart") === "true" && isAuthenticated) {
          setIsLoading(true);
          fetchDomainOverview(urlDomain, country)
            .then((d) => {
              setReport(d);
              refreshUser();
            })
            .catch(() => {})
            .finally(() => setIsLoading(false));
        }
      }
    }
  }, [isAuthenticated, country, refreshUser]);

  async function handleAnalyze(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!domainInput.trim()) return;

    // Option A: If not authenticated, open the sleek signup/login modal directly
    if (!isAuthenticated) {
      setIsAuthPromptOpen(true);
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const data = await fetchDomainOverview(domainInput.trim(), country);
      setReport(data);
      if (isAuthenticated) {
        await refreshUser();
      }
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else if (err?.response?.status === 401) {
        setIsAuthPromptOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to analyze domain.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
        
        {/* Header Hero */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 14px",
              background: "rgba(255, 107, 53, 0.1)",
              color: "#ff6b35",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "12px",
            }}
          >
            <Globe size={14} /> Domain & Website Intelligence
          </span>
          <h1 style={{ fontSize: "34px", fontWeight: 800, color: "var(--text-primary, #0f172a)", marginBottom: "10px" }}>
            Uncover Competitor Traffic & Top Ranking Pages
          </h1>
          <p style={{ fontSize: "16px", color: "var(--text-secondary, #64748b)", maxWidth: "600px", margin: "0 auto" }}>
            Analyze domain authority, estimated Google search traffic, organic keywords, and backlink profiles in seconds.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleAnalyze}
            style={{
              display: "flex",
              maxWidth: "680px",
              margin: "28px auto 14px",
              background: "#ffffff",
              padding: "6px",
              borderRadius: "14px",
              border: "1px solid var(--border-primary, #e2e8f0)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
              alignItems: "center",
            }}
          >
            <div style={{ padding: "0 12px", color: "#94a3b8" }}>
              <Globe size={20} />
            </div>
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Enter domain (e.g. shopify.com, stripe.com)"
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "15px",
                padding: "8px 0",
                color: "#0f172a",
              }}
              required
            />
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                padding: "8px 12px",
                fontSize: "14px",
                background: "#f8fafc",
                borderRadius: "8px",
                marginRight: "8px",
                color: "#475569",
                cursor: "pointer",
              }}
            >
              <option value="us">🇺🇸 United States</option>
              <option value="in">🇮🇳 India</option>
              <option value="uk">🇬🇧 United Kingdom</option>
              <option value="ca">🇨🇦 Canada</option>
              <option value="au">🇦🇺 Australia</option>
            </select>
            <button
              type="submit"
              disabled={isLoading}
              style={{
                background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                color: "#ffffff",
                border: "none",
                padding: "12px 24px",
                borderRadius: "10px",
                fontWeight: 700,
                fontSize: "14px",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              {isLoading ? (
                <span>Analyzing...</span>
              ) : (
                <>
                  <Search size={16} /> Search Domain
                </>
              )}
            </button>
          </form>

          {/* Sample quick pills */}
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", fontSize: "13px", color: "#64748b" }}>
            <span>Try:</span>
            {["shopify.com", "stripe.com", "canva.com", "notion.so"].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setDomainInput(sample);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ff6b35",
                  cursor: "pointer",
                  textDecoration: "underline",
                  padding: 0,
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              padding: "14px 20px",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#dc2626",
              borderRadius: "10px",
              maxWidth: "680px",
              margin: "0 auto 28px",
              textAlign: "center",
              fontWeight: 600,
            }}
          >
            ✕ {error}
          </div>
        )}

        {/* Report Overview Section */}
        {report && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Top Stat Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "20px",
                marginBottom: "30px",
              }}
            >
              {/* Authority Score */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>Authority Score</span>
                  <Award size={18} color="#ff6b35" />
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                  <span style={{ fontSize: "36px", fontWeight: 800, color: "#0f172a" }}>{report.authority_score}</span>
                  <span style={{ color: "#10b981", fontSize: "13px", fontWeight: 600 }}>/ 100 High</span>
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "6px" }}>Domain trust & backlink power</div>
              </div>

              {/* Organic Search Traffic */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>Organic Search Traffic</span>
                  <TrendingUp size={18} color="#10b981" />
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                  <span style={{ fontSize: "36px", fontWeight: 800, color: "#0f172a" }}>
                    {report.organic_traffic.toLocaleString()}
                  </span>
                  <span style={{ color: "#10b981", fontSize: "13px", fontWeight: 600 }}>monthly visits</span>
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "6px" }}>
                  Estimated Google organic visits
                </div>
              </div>

              {/* Organic Keywords */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>Ranking Keywords</span>
                  <Layers size={18} color="#6366f1" />
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                  <span style={{ fontSize: "36px", fontWeight: 800, color: "#0f172a" }}>
                    {report.organic_keywords_count.toLocaleString()}
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>keywords</span>
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "6px" }}>
                  Top 3: <strong>{report.ranking_distribution.top3}</strong> | Top 10: <strong>{report.ranking_distribution.pos4_10}</strong>
                </div>
              </div>

              {/* Backlinks */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>Backlink Profile</span>
                  <Link2 size={18} color="#0284c7" />
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                  <span style={{ fontSize: "36px", fontWeight: 800, color: "#0f172a" }}>
                    {report.backlinks.total.toLocaleString()}
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: 600, color: "#64748b" }}>links</span>
                </div>
                <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "6px" }}>
                  From <strong>{report.backlinks.referring_domains.toLocaleString()}</strong> domains ({report.backlinks.dofollow_percent}% dofollow)
                </div>
              </div>
            </div>

            {/* 6-Month Traffic Trend Chart */}
            <div
              style={{
                background: "#ffffff",
                padding: "28px",
                borderRadius: "14px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                marginBottom: "30px",
              }}
            >
              <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "20px" }}>
                Organic Traffic Trend (Past 6 Months)
              </h3>
              <div style={{ width: "100%", height: "240px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={report.traffic_trend}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip
                      formatter={(val: any) => [`${Number(val).toLocaleString()} visits`, "Organic Traffic"]}
                      contentStyle={{ background: "#0f172a", color: "#fff", borderRadius: "8px", border: "none" }}
                    />
                    <Line type="monotone" dataKey="traffic" stroke="#ff6b35" strokeWidth={3} dot={{ r: 4, fill: "#ff6b35" }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sub-Tabs: Top Keywords / Top Pages / Competitors */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "14px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", borderBottom: "1px solid var(--border-primary, #e2e8f0)", background: "#f8fafc" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("keywords")}
                  style={{
                    padding: "16px 24px",
                    fontWeight: 700,
                    fontSize: "14px",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: activeTab === "keywords" ? "#ff6b35" : "#64748b",
                    borderBottom: activeTab === "keywords" ? "2px solid #ff6b35" : "none",
                  }}
                >
                  Top Organic Keywords ({report.top_keywords.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("pages")}
                  style={{
                    padding: "16px 24px",
                    fontWeight: 700,
                    fontSize: "14px",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: activeTab === "pages" ? "#ff6b35" : "#64748b",
                    borderBottom: activeTab === "pages" ? "2px solid #ff6b35" : "none",
                  }}
                >
                  Top Performing Pages ({report.top_pages.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("competitors")}
                  style={{
                    padding: "16px 24px",
                    fontWeight: 700,
                    fontSize: "14px",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: activeTab === "competitors" ? "#ff6b35" : "#64748b",
                    borderBottom: activeTab === "competitors" ? "2px solid #ff6b35" : "none",
                  }}
                >
                  Main Organic Competitors ({report.competitors.length})
                </button>
              </div>

              {/* Tab 1 Content: Keywords */}
              {activeTab === "keywords" && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                        <th style={{ padding: "12px 20px" }}>Keyword</th>
                        <th style={{ padding: "12px 20px" }}>Position</th>
                        <th style={{ padding: "12px 20px" }}>Search Volume</th>
                        <th style={{ padding: "12px 20px" }}>CPC</th>
                        <th style={{ padding: "12px 20px" }}>Traffic Share</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.top_keywords.map((kw, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 20px", fontWeight: 600 }}>{kw.keyword}</td>
                          <td style={{ padding: "14px 20px" }}>
                            <span style={{ background: "rgba(16, 185, 129, 0.12)", color: "#059669", padding: "3px 10px", borderRadius: "12px", fontWeight: 700, fontSize: "12px" }}>
                              #{kw.position}
                            </span>
                          </td>
                          <td style={{ padding: "14px 20px" }}>{kw.search_volume.toLocaleString()}</td>
                          <td style={{ padding: "14px 20px" }}>${kw.cpc.toFixed(2)}</td>
                          <td style={{ padding: "14px 20px" }}>{kw.traffic_share}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 2 Content: Pages */}
              {activeTab === "pages" && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                        <th style={{ padding: "12px 20px" }}>Page URL</th>
                        <th style={{ padding: "12px 20px" }}>Traffic Share</th>
                        <th style={{ padding: "12px 20px" }}>Est. Visits</th>
                        <th style={{ padding: "12px 20px" }}>Keywords</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.top_pages.map((p, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 20px", fontWeight: 600, color: "#ff6b35" }}>
                            <a href={p.url} target="_blank" rel="noreferrer" style={{ color: "inherit", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                              {p.url} <ExternalLink size={13} />
                            </a>
                          </td>
                          <td style={{ padding: "14px 20px" }}>{p.traffic_percentage}%</td>
                          <td style={{ padding: "14px 20px" }}>{p.estimated_visits.toLocaleString()}</td>
                          <td style={{ padding: "14px 20px" }}>{p.keywords_count.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tab 3 Content: Competitors */}
              {activeTab === "competitors" && (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                        <th style={{ padding: "12px 20px" }}>Competitor Domain</th>
                        <th style={{ padding: "12px 20px" }}>Common Keywords</th>
                        <th style={{ padding: "12px 20px" }}>Search Traffic</th>
                        <th style={{ padding: "12px 20px" }}>Traffic Overlap</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.competitors.map((c, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 20px", fontWeight: 700 }}>{c.domain}</td>
                          <td style={{ padding: "14px 20px" }}>{c.common_keywords.toLocaleString()}</td>
                          <td style={{ padding: "14px 20px" }}>{c.search_traffic.toLocaleString()}</td>
                          <td style={{ padding: "14px 20px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <div style={{ flex: 1, height: "6px", background: "#e2e8f0", borderRadius: "3px", overflow: "hidden", maxWidth: "80px" }}>
                                <div style={{ width: `${c.traffic_overlap_percent}%`, height: "100%", background: "#ff6b35" }} />
                              </div>
                              <span style={{ fontSize: "12px", fontWeight: 600 }}>{c.traffic_overlap_percent}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        requiredCredits={2}
        currentCredits={credits}
        toolName="Domain & Website Intelligence"
      />

      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        toolName="Domain & Website Intelligence"
        actionTitle={`Unlock Full Analysis for "${domainInput.trim() || "Domain"}"`}
        description="Create your free account to view organic search traffic estimates, top ranking pages, competitor overlaps, and backlink metrics with 50 free credits."
        redirectUrl={`/seo/tools/domain-overview?domain=${encodeURIComponent(domainInput.trim())}&autostart=true`}
      />
    </div>
  );
}
