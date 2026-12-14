"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  startSiteAudit,
  getSiteAuditStatus,
  FullAuditReport,
  PageAuditResult,
} from "@/lib/api/jobs";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import AuthPromptModal from "@/components/dialog/AuthPromptModal";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function SiteAuditPage() {
  const { credits, isAuthenticated, refreshUser } = useAuth();

  const [urlInput, setUrlInput] = useState("https://example.com");
  const [maxPages, setMaxPages] = useState<number>(25);
  const [isCrawling, setIsCrawling] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [report, setReport] = useState<FullAuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filterIssue, setFilterIssue] = useState<"all" | "errors" | "warnings">("all");
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);

  // Auto-fill URL from query if redirected back from auth
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlParam = params.get("url");
      if (urlParam) {
        setUrlInput(urlParam);
      }
    }
  }, []);

  async function handleStartAudit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    // Option A: If not authenticated, open the sleek signup/login modal directly
    if (!isAuthenticated) {
      setIsAuthPromptOpen(true);
      return;
    }

    setError(null);
    setIsCrawling(true);
    setReport(null);

    try {
      const res = await startSiteAudit(urlInput.trim(), maxPages);
      setJobId(res.data.jobId);
      if (isAuthenticated) {
        await refreshUser();
      }
    } catch (err: any) {
      setIsCrawling(false);
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else if (err?.response?.status === 401) {
        setIsAuthPromptOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to start site audit.");
      }
    }
  }

  // Poll for background job completion
  useEffect(() => {
    if (!jobId || !isCrawling) return;

    const interval = setInterval(async () => {
      try {
        const job = await getSiteAuditStatus(jobId);
        if (job.status === "completed" && job.result) {
          setReport(job.result);
          setIsCrawling(false);
          clearInterval(interval);
        } else if (job.status === "failed") {
          setError(job.error || "Crawl job failed.");
          setIsCrawling(false);
          clearInterval(interval);
        }
      } catch (pollErr) {
        console.warn("Poll status check:", pollErr);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId, isCrawling]);

  const filteredPages = (report?.pages || []).filter((page) => {
    if (filterIssue === "errors") {
      return page.issues.some((i) => i.type === "error");
    }
    if (filterIssue === "warnings") {
      return page.issues.some((i) => i.type === "warning");
    }
    return true;
  });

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
              background: "rgba(16, 185, 129, 0.1)",
              color: "#059669",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "12px",
            }}
          >
            <Activity size={14} /> Technical SEO & Website Audit
          </span>
          <h1 style={{ fontSize: "34px", fontWeight: 800, color: "var(--text-primary, #0f172a)", marginBottom: "10px" }}>
            Automated Website Crawler & Health Audit
          </h1>
          <p style={{ fontSize: "16px", color: "var(--text-secondary, #64748b)", maxWidth: "620px", margin: "0 auto" }}>
            Crawl internal pages to detect 404 broken links, title/meta length issues, heading hierarchy, and Core Web Vitals readiness.
          </p>

          {/* Form */}
          <form
            onSubmit={handleStartAudit}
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
              <Search size={20} />
            </div>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://yourwebsite.com"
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
              value={maxPages}
              onChange={(e) => setMaxPages(Number(e.target.value))}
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
              <option value={10}>10 Pages (Fast)</option>
              <option value={25}>25 Pages (Standard)</option>
              <option value={50}>50 Pages (Deep)</option>
              <option value={100}>100 Pages (Pro)</option>
            </select>
            <button
              type="submit"
              disabled={isCrawling}
              style={{
                background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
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
              {isCrawling ? (
                <span>Crawling...</span>
              ) : (
                <>
                  <RefreshCw size={15} /> Start Audit
                </>
              )}
            </button>
          </form>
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

        {/* Crawling Progress Loader */}
        {isCrawling && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "40px",
              textAlign: "center",
              border: "1px solid var(--border-primary, #e2e8f0)",
              maxWidth: "600px",
              margin: "0 auto 40px",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                border: "4px solid #f1f5f9",
                borderTopColor: "#10b981",
                animation: "spin 1s linear infinite",
                margin: "0 auto 20px",
              }}
            />
            <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "8px" }}>
              Crawling & Auditing Pages...
            </h3>
            <p style={{ fontSize: "14px", color: "#64748b" }}>
              Examining HTTP headers, title tags, broken links, image alt attributes, and mobile viewports.
            </p>
          </motion.div>
        )}

        {/* Audit Results View */}
        {report && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Top Overview Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px",
                marginBottom: "30px",
              }}
            >
              {/* Health Score */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  display: "flex",
                  alignItems: "center",
                  gap: "20px",
                }}
              >
                <div
                  style={{
                    width: "72px",
                    height: "72px",
                    borderRadius: "50%",
                    background: report.healthScore >= 80 ? "rgba(16, 185, 129, 0.15)" : "rgba(245, 158, 11, 0.15)",
                    color: report.healthScore >= 80 ? "#059669" : "#d97706",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "24px",
                    fontWeight: 900,
                  }}
                >
                  {report.healthScore}%
                </div>
                <div>
                  <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>Site Health Score</div>
                  <div style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a" }}>
                    {report.healthScore >= 80 ? "Good Condition" : "Needs Optimization"}
                  </div>
                </div>
              </div>

              {/* Pages Crawled */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                }}
              >
                <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 600, marginBottom: "6px" }}>Pages Crawled</div>
                <div style={{ fontSize: "32px", fontWeight: 800, color: "#0f172a" }}>{report.pagesCrawled}</div>
                <div style={{ fontSize: "12px", color: "#10b981", fontWeight: 600 }}>Crawl completed</div>
              </div>

              {/* Errors */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>Critical Errors</span>
                  <AlertCircle size={16} color="#ef4444" />
                </div>
                <div style={{ fontSize: "32px", fontWeight: 800, color: "#ef4444" }}>{report.errorsCount}</div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>Require immediate action</div>
              </div>

              {/* Warnings */}
              <div
                style={{
                  background: "#ffffff",
                  padding: "24px",
                  borderRadius: "14px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>Warnings</span>
                  <AlertTriangle size={16} color="#f59e0b" />
                </div>
                <div style={{ fontSize: "32px", fontWeight: 800, color: "#f59e0b" }}>{report.warningsCount}</div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>On-page optimizations</div>
              </div>
            </div>

            {/* Filter Buttons */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
              <button
                type="button"
                onClick={() => setFilterIssue("all")}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "13px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  background: filterIssue === "all" ? "#0f172a" : "#ffffff",
                  color: filterIssue === "all" ? "#ffffff" : "#475569",
                  cursor: "pointer",
                }}
              >
                All Pages ({report.pages.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterIssue("errors")}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "13px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  background: filterIssue === "errors" ? "#ef4444" : "#ffffff",
                  color: filterIssue === "errors" ? "#ffffff" : "#475569",
                  cursor: "pointer",
                }}
              >
                Errors Only
              </button>
              <button
                type="button"
                onClick={() => setFilterIssue("warnings")}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "13px",
                  border: "1px solid var(--border-primary, #e2e8f0)",
                  background: filterIssue === "warnings" ? "#f59e0b" : "#ffffff",
                  color: filterIssue === "warnings" ? "#ffffff" : "#475569",
                  cursor: "pointer",
                }}
              >
                Warnings Only
              </button>
            </div>

            {/* Crawled Pages Audit Table */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "14px",
                border: "1px solid var(--border-primary, #e2e8f0)",
                overflow: "hidden",
              }}
            >
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
                      <th style={{ padding: "14px 20px" }}>URL</th>
                      <th style={{ padding: "14px 20px" }}>Status</th>
                      <th style={{ padding: "14px 20px" }}>Title Tag</th>
                      <th style={{ padding: "14px 20px" }}>Speed</th>
                      <th style={{ padding: "14px 20px" }}>Detected Issues</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPages.map((page, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "14px 20px", maxWidth: "280px" }}>
                          <a
                            href={page.url}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              color: "#0f172a",
                              fontWeight: 600,
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              wordBreak: "break-all",
                            }}
                          >
                            {page.url} <ExternalLink size={12} color="#94a3b8" />
                          </a>
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: "6px",
                              fontSize: "12px",
                              fontWeight: 700,
                              background: page.statusCode === 200 ? "rgba(16, 185, 129, 0.12)" : "rgba(239, 68, 68, 0.12)",
                              color: page.statusCode === 200 ? "#059669" : "#dc2626",
                            }}
                          >
                            {page.statusCode || "Failed"}
                          </span>
                        </td>
                        <td style={{ padding: "14px 20px", maxWidth: "240px" }}>
                          <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {page.title || <span style={{ color: "#ef4444" }}>Missing Title</span>}
                          </div>
                          <div style={{ fontSize: "11px", color: "#94a3b8" }}>{page.titleLength} characters</div>
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          <span style={{ fontSize: "12px", color: page.responseTimeMs > 2500 ? "#f59e0b" : "#64748b" }}>
                            {page.responseTimeMs}ms
                          </span>
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          {page.issues.length === 0 ? (
                            <span style={{ color: "#059669", display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px" }}>
                              <CheckCircle2 size={13} /> Clean
                            </span>
                          ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                              {page.issues.map((issue, issueIdx) => (
                                <span
                                  key={issueIdx}
                                  style={{
                                    fontSize: "11.5px",
                                    color: issue.type === "error" ? "#dc2626" : "#d97706",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px",
                                  }}
                                >
                                  {issue.type === "error" ? <AlertCircle size={12} /> : <AlertTriangle size={12} />}
                                  {issue.message}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

      </div>

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        requiredCredits={5}
        currentCredits={credits}
        toolName="Technical SEO & Website Audit"
      />

      <AuthPromptModal
        isOpen={isAuthPromptOpen}
        onClose={() => setIsAuthPromptOpen(false)}
        toolName="Technical SEO & Website Audit"
        actionTitle={`Run Deep Website Audit for "${urlInput || "Website"}"`}
        description="Create your free account to run automated crawls, detect 404 broken links, verify Core Web Vitals, and get prioritized fix recommendations with 50 free credits."
        redirectUrl={`/seo/tools/site-audit?url=${encodeURIComponent(urlInput.trim())}`}
      />
    </div>
  );
}
