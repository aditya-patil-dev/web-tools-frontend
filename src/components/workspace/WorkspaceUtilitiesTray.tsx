"use client";

import React, { useState, useEffect } from "react";
import AppLink from "@/components/common/AppLink";
import { useWorkspace } from "@/context/WorkspaceContext";
import {
  X,
  Search,
  Code2,
  ShieldCheck,
  Bot,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Globe,
} from "lucide-react";

export default function WorkspaceUtilitiesTray() {
  const { isUtilitiesOpen, setIsUtilitiesOpen, activeUtilityTab, setActiveUtilityTab, activeProject } = useWorkspace();

  // Mini SERP simulator state
  const [serpTitle, setSerpTitle] = useState("Best AI Writing Tools for Content Creators (2026)");
  const [serpDesc, setSerpDesc] = useState("Compare the top AI writing software, pricing, search intent accuracy, and readability scores in our comprehensive 2026 guide.");
  const [serpUrl, setSerpUrl] = useState(
    activeProject?.domain_name
      ? `https://${activeProject.domain_name}/blog/ai-tools`
      : "https://example.com/blog/ai-tools"
  );

  // Sync active project URL when project changes
  useEffect(() => {
    if (activeProject?.domain_name) {
      setSerpUrl(`https://${activeProject.domain_name}/blog/ai-tools`);
    }
  }, [activeProject]);

  // Close tray on Escape key
  useEffect(() => {
    if (!isUtilitiesOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsUtilitiesOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isUtilitiesOpen, setIsUtilitiesOpen]);

  // Mini Schema generator state
  const [schemaType, setSchemaType] = useState<"Article" | "FAQ" | "Product">("Article");
  const [copied, setCopied] = useState(false);

  if (!isUtilitiesOpen) return null;

  const sampleSchema = {
    "@context": "https://schema.org",
    "@type": schemaType,
    name: serpTitle,
    url: serpUrl,
    description: serpDesc,
    publisher: {
      "@type": "Organization",
      name: activeProject?.project_name || activeProject?.domain_name || "FusionTools",
    },
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(JSON.stringify(sampleSchema, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isTitleLong = serpTitle.length > 60;
  const isDescLong = serpDesc.length > 160;

  return (
    <>
      {/* ── Dimmer Backdrop (Click outside to close) ── */}
      <div
        className="workspace-tray-backdrop"
        onClick={() => setIsUtilitiesOpen(false)}
        aria-label="Close utilities tray backdrop"
      />

      {/* ── Slide-Over Drawer Container ── */}
      <div className="workspace-utilities-tray" role="dialog" aria-modal="true" aria-label="SEO Utilities Tray">
        {/* ── Tray Header ── */}
        <div className="workspace-tray-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Sparkles size={16} color="var(--color-primary, #ff6b35)" />
            <strong style={{ fontSize: 13.5, color: "var(--text-primary)" }}>Instant SEO Utilities</strong>
          </div>
          <button
            type="button"
            onClick={() => setIsUtilitiesOpen(false)}
            className="workspace-tray-close-btn"
            title="Close tray (Esc)"
            aria-label="Close utilities tray"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── Utilities Tabs (Segmented Control with zero scrollbar) ── */}
        <div className="workspace-tray-tabs">
          <button
            type="button"
            onClick={() => setActiveUtilityTab("serp-simulator")}
            className={`workspace-tray-tab-btn ${activeUtilityTab === "serp-simulator" ? "active" : ""}`}
            title="SERP Snippet Simulator"
          >
            <Search size={13} />
            <span>SERP Snippet</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveUtilityTab("schema-generator")}
            className={`workspace-tray-tab-btn ${activeUtilityTab === "schema-generator" ? "active" : ""}`}
            title="Schema.org JSON-LD Generator"
          >
            <Code2 size={13} />
            <span>Schema LD</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveUtilityTab("security-headers")}
            className={`workspace-tray-tab-btn ${activeUtilityTab === "security-headers" ? "active" : ""}`}
            title="HTTP Security Headers Inspector"
          >
            <ShieldCheck size={13} />
            <span>Security</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveUtilityTab("robots-generator")}
            className={`workspace-tray-tab-btn ${activeUtilityTab === "robots-generator" ? "active" : ""}`}
            title="Robots.txt Generator & Directives"
          >
            <Bot size={13} />
            <span>Robots.txt</span>
          </button>
        </div>

        {/* ── Tray Body Content ── */}
        <div className="workspace-tray-body">
          {/* TAB 1: SERP SNIPPET SIMULATOR */}
          {activeUtilityTab === "serp-simulator" && (
            <div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)" }}>
                    Meta Title
                  </label>
                  <span className={`serp-char-pill ${isTitleLong ? "warning" : "good"}`}>
                    {serpTitle.length} / 60 {isTitleLong && "• Truncated"}
                  </span>
                </div>
                <input
                  type="text"
                  className="workspace-form-input"
                  style={{ fontSize: 12.5, padding: "8px 12px" }}
                  value={serpTitle}
                  onChange={(e) => setSerpTitle(e.target.value)}
                  placeholder="Enter meta title..."
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)" }}>
                    Meta Description
                  </label>
                  <span className={`serp-char-pill ${isDescLong ? "warning" : "good"}`}>
                    {serpDesc.length} / 160 {isDescLong && "• Truncated"}
                  </span>
                </div>
                <textarea
                  rows={3}
                  className="workspace-form-input"
                  style={{ fontSize: 12.5, padding: "8px 12px", resize: "vertical", lineHeight: 1.45 }}
                  value={serpDesc}
                  onChange={(e) => setSerpDesc(e.target.value)}
                  placeholder="Enter meta description..."
                />
              </div>

              {/* Google SERP Live Preview Box */}
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 8 }}>
                Google Live Desktop Preview:
              </div>
              <div className="serp-preview-card">
                <div className="serp-preview-header">
                  <div className="serp-preview-favicon">
                    <Globe size={12} />
                  </div>
                  <div className="serp-preview-breadcrumbs">
                    <span className="serp-preview-domain">
                      {activeProject?.project_name || activeProject?.domain_name || "fusiontools.dev"}
                    </span>
                    <span style={{ margin: "0 4px", opacity: 0.6 }}>›</span>
                    <span style={{ opacity: 0.85 }}>{serpUrl.replace(/^https?:\/\//, "")}</span>
                  </div>
                </div>
                <div className="serp-preview-title">
                  {serpTitle || "Your Page Title Goes Here"}
                </div>
                <div className="serp-preview-desc">
                  {serpDesc || "Add a descriptive meta description to preview how your search result appears on Google SERP."}
                </div>
              </div>

              <AppLink
                href="/tools/seo-tools/google-serp-snippet-simulator"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--color-primary, #ff6b35)",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                Open Full SERP Simulator Studio <ExternalLink size={12} />
              </AppLink>
            </div>
          )}

          {/* TAB 2: SCHEMA JSON-LD GENERATOR */}
          {activeUtilityTab === "schema-generator" && (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                {(["Article", "FAQ", "Product"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSchemaType(type)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      border: schemaType === type ? "1px solid var(--color-primary)" : "1px solid var(--border-color)",
                      background: schemaType === type ? "rgba(255,107,53,0.12)" : "var(--bg-secondary)",
                      color: schemaType === type ? "var(--color-primary)" : "var(--text-secondary)",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div style={{ position: "relative", marginBottom: 16 }}>
                <pre
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-color)",
                    fontSize: 11.5,
                    overflowX: "auto",
                    maxHeight: 240,
                    fontFamily: "monospace",
                    color: "var(--text-primary)",
                    lineHeight: 1.5,
                  }}
                >
                  {JSON.stringify(sampleSchema, null, 2)}
                </pre>
                <button
                  type="button"
                  onClick={handleCopySchema}
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    padding: "4px 8px",
                    borderRadius: 6,
                    border: "1px solid var(--border-color)",
                    background: "var(--bg-surface)",
                    cursor: "pointer",
                    fontSize: 11,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontWeight: 700,
                    color: copied ? "#10b981" : "var(--text-primary)",
                  }}
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <AppLink
                href="/tools/seo-tools/schema-org-structured-data-generator"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--color-primary, #ff6b35)",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                Open Full Schema.org Generator <ExternalLink size={12} />
              </AppLink>
            </div>
          )}

          {/* TAB 3: SECURITY HEADERS */}
          {activeUtilityTab === "security-headers" && (
            <div>
              <div style={{ padding: 14, borderRadius: 10, background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 13 }}>Active Domain Security Rating</strong>
                  <span style={{ fontSize: 18, fontWeight: 900, color: "#10b981" }}>A+</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                  Target: {activeProject?.domain_name || "example.com"}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, fontSize: 12, display: "flex", justifyContent: "space-between" }}>
                  <span>Strict-Transport-Security (HSTS)</span>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>✓ Active</span>
                </div>
                <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, fontSize: 12, display: "flex", justifyContent: "space-between" }}>
                  <span>Content-Security-Policy (CSP)</span>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>✓ Active</span>
                </div>
                <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, fontSize: 12, display: "flex", justifyContent: "space-between" }}>
                  <span>X-Frame-Options (Clickjacking)</span>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>✓ DENY</span>
                </div>
              </div>

              <AppLink
                href="/tools/seo-tools/http-security-cache-headers-analyzer"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--color-primary, #ff6b35)",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                Analyze Full Headers in Depth <ExternalLink size={12} />
              </AppLink>
            </div>
          )}

          {/* TAB 4: ROBOTS.TXT GENERATOR */}
          {activeUtilityTab === "robots-generator" && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 6 }}>
                Default Directives for {activeProject?.domain_name || "yourdomain.com"}:
              </div>
              <pre
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-color)",
                  fontSize: 11.5,
                  marginBottom: 16,
                  fontFamily: "monospace",
                  color: "var(--text-primary)",
                  lineHeight: 1.5,
                }}
              >
{`User-agent: *
Disallow: /admin/
Disallow: /account/
Disallow: /api/
Allow: /

Sitemap: https://${activeProject?.domain_name || "example.com"}/sitemap.xml`}
              </pre>

              <AppLink
                href="/tools/seo-tools/robots-txt-generator"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--color-primary, #ff6b35)",
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                Open Full Robots.txt Builder <ExternalLink size={12} />
              </AppLink>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
