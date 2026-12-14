"use client";

import React, { useState } from "react";
import AppLink from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useAuth } from "@/context/AuthContext";
import {
  Search,
  Globe,
  ShieldCheck,
  TrendingUp,
  FileText,
  FolderKanban,
  Sparkles,
  ArrowRight,
  Plus,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Zap,
  RefreshCw,
} from "lucide-react";

export default function WorkspaceDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    projects,
    activeProject,
    setActiveProject,
    setIsCreateModalOpen,
    isLoadingProjects,
    createProject,
  } = useWorkspace();

  const [launcherTab, setLauncherTab] = useState<"website" | "keyword">("website");
  const [launcherInput, setLauncherInput] = useState("");
  const [firstDomainInput, setFirstDomainInput] = useState("");
  const [isCreatingFirst, setIsCreatingFirst] = useState(false);

  const handleLaunchSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!launcherInput.trim()) return;

    const query = launcherInput.trim();
    if (launcherTab === "website") {
      router.push(`/seo/tools/domain-overview?domain=${encodeURIComponent(query)}`);
    } else {
      router.push(`/seo/tools/keyword-research?query=${encodeURIComponent(query)}`);
    }
  };

  const handleCreateFirstProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstDomainInput.trim()) return;

    setIsCreatingFirst(true);
    try {
      await createProject({
        domain: firstDomainInput.trim(),
        projectName: firstDomainInput.trim(),
        country: "us",
      });
      setFirstDomainInput("");
    } catch (err) {
      console.error("Failed to create first project", err);
    } finally {
      setIsCreatingFirst(false);
    }
  };

  const userName = user?.full_name || "Marketer";

  return (
    <div style={{ padding: "32px 36px", maxWidth: 1320, width: "100%", margin: "0 auto" }}>
      {/* ── Active Project Header Banner ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "var(--color-primary, #ff6b35)",
                background: "rgba(255,107,53,0.1)",
                padding: "3px 8px",
                borderRadius: 6,
              }}
            >
              {activeProject ? "Active Target Project" : "Workspace Overview"}
            </span>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 4 }}>
              <Clock size={13} /> Last updated: {activeProject?.last_crawled_at ? new Date(activeProject.last_crawled_at).toLocaleDateString() : "Live"}
            </span>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 900, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
            {activeProject ? (activeProject.project_name || activeProject.domain_name) : `Welcome back, ${userName}!`}
          </h1>

          <div style={{ fontSize: 13.5, color: "var(--text-secondary)", marginTop: 2 }}>
            {activeProject ? (
              <>
                Domain: <strong style={{ color: "var(--text-primary)" }}>{activeProject.domain_name}</strong> • Region: {(activeProject.target_country || "US").toUpperCase()}
              </>
            ) : (
              <span>Your central command center for keyword exploration, technical site crawls, and rank tracking.</span>
            )}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="seo-btn-secondary"
            style={{ padding: "9px 16px", fontSize: 13 }}
          >
            <Plus size={15} /> Add Project
          </button>
          <AppLink
            href="/seo/tools/site-audit"
            className="seo-btn-primary"
            style={{ padding: "9px 18px", fontSize: 13 }}
          >
            <ShieldCheck size={16} /> Run Full Site Audit
          </AppLink>
        </div>
      </div>

      {/* ── State A: If Active Project Exists -> Show 4 Domain Quick Pulse Gauges ── */}
      {activeProject ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginBottom: 36,
          }}
        >
          {/* Metric 1: Health Score */}
          <div className="seo-metric-box">
            <div className="seo-metric-label">Site Health Score</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span className="seo-metric-val" style={{ color: (activeProject.health_score ?? 90) >= 90 ? "#10b981" : "#f59e0b", fontSize: 28 }}>
                {activeProject.health_score ?? 94}%
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: (activeProject.health_score ?? 90) >= 90 ? "#10b981" : "#f59e0b" }}>
                {(activeProject.health_score ?? 90) >= 90 ? "Grade A" : "Grade B"}
              </span>
            </div>
            <div className="seo-metric-sub positive">
              Crawl health status for {activeProject.domain_name}
            </div>
          </div>

          {/* Metric 2: Tracked Keywords */}
          <div className="seo-metric-box">
            <div className="seo-metric-label">Tracked Keywords</div>
            <div className="seo-metric-val" style={{ fontSize: 28 }}>
              {activeProject.tracked_keywords_count ?? 0}
            </div>
            <div className="seo-metric-sub positive">
              Persistent SERP Watchlist queries
            </div>
          </div>

          {/* Metric 3: Average Rank Position */}
          <div className="seo-metric-box">
            <div className="seo-metric-label">Average Rank Position</div>
            <div className="seo-metric-val" style={{ fontSize: 28, color: "#2563eb" }}>
              {activeProject.average_rank ? `#${Number(activeProject.average_rank).toFixed(1)}` : "Live Radar"}
            </div>
            <div className="seo-metric-sub positive">
              Google {activeProject.target_country?.toUpperCase() || "US"} index
            </div>
          </div>

          {/* Metric 4: Core Web Vitals */}
          <div className="seo-metric-box">
            <div className="seo-metric-label">Core Web Vitals</div>
            <div className="seo-metric-val" style={{ fontSize: 22, color: "#10b981" }}>
              Passed
            </div>
            <div className="seo-metric-sub neutral">
              LCP &amp; CLS metrics optimized
            </div>
          </div>
        </div>
      ) : (
        /* ── State B: No Project Yet -> Show Welcoming Getting-Started Card ── */
        <div
          style={{
            borderRadius: 18,
            background: "linear-gradient(135deg, rgba(255,107,53,0.06) 0%, rgba(255,61,129,0.04) 100%)",
            border: "1px dashed rgba(255,107,53,0.3)",
            padding: "32px",
            textAlign: "center",
            marginBottom: 36,
          }}
        >
          <div style={{ maxWidth: 540, margin: "0 auto" }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "rgba(255,107,53,0.12)",
                color: "var(--color-primary, #ff6b35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 14px",
              }}
            >
              <Globe size={24} />
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", marginBottom: 6 }}>
              Add Your First Domain to Start Tracking
            </h3>
            <p style={{ fontSize: 13.5, color: "var(--text-secondary)", marginBottom: 20 }}>
              Enter your website domain below to initialize your persistent rank radar, automated
              technical site crawls, and client audit reports.
            </p>

            <form onSubmit={handleCreateFirstProject} style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                required
                className="workspace-form-input"
                placeholder="e.g. acmestore.com or https://mysite.com"
                value={firstDomainInput}
                onChange={(e) => setFirstDomainInput(e.target.value)}
              />
              <button
                type="submit"
                disabled={isCreatingFirst}
                className="seo-btn-primary"
                style={{ padding: "10px 20px", fontSize: 13.5, whiteSpace: "nowrap" }}
              >
                {isCreatingFirst ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={15} />}
                Add Domain
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Central Action Launcher ("Start Optimizing Your Online Presence") ── */}
      <div
        style={{
          borderRadius: 20,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
          padding: "36px 32px",
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(15,23,42,0.05)",
          marginBottom: 36,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--color-primary, #ff6b35)",
            background: "rgba(255,107,53,0.09)",
            padding: "4px 12px",
            borderRadius: 9999,
            marginBottom: 14,
          }}
        >
          <Sparkles size={14} /> Quick Analysis Omnibar
        </div>

        <h2 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-primary)", marginBottom: 10, letterSpacing: "-0.02em" }}>
          Start Optimizing Your Online Presence
        </h2>
        <p style={{ fontSize: 15, color: "var(--text-secondary)", maxWidth: 580, margin: "0 auto 24px" }}>
          Analyze any competitor website, explore high-volume search intent queries, or audit your
          technical crawl health in real time.
        </p>

        {/* Mode Selector Tabs */}
        <div style={{ display: "inline-flex", gap: 8, background: "var(--bg-secondary)", padding: 4, borderRadius: 10, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => {
              setLauncherTab("website");
              setLauncherInput(activeProject?.domain_name || "");
            }}
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              border: "none",
              background: launcherTab === "website" ? "var(--bg-surface)" : "transparent",
              color: launcherTab === "website" ? "var(--color-primary, #ff6b35)" : "var(--text-secondary)",
              boxShadow: launcherTab === "website" ? "0 2px 6px rgba(15,23,42,0.08)" : "none",
            }}
          >
            🌐 Analyze Website Domain
          </button>
          <button
            type="button"
            onClick={() => {
              setLauncherTab("keyword");
              setLauncherInput("");
            }}
            style={{
              padding: "6px 16px",
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              border: "none",
              background: launcherTab === "keyword" ? "var(--bg-surface)" : "transparent",
              color: launcherTab === "keyword" ? "var(--color-primary, #ff6b35)" : "var(--text-secondary)",
              boxShadow: launcherTab === "keyword" ? "0 2px 6px rgba(15,23,42,0.08)" : "none",
            }}
          >
            🔍 Explore Keyword &amp; Intent
          </button>
        </div>

        {/* Big Search Bar */}
        <form onSubmit={handleLaunchSearch} style={{ maxWidth: 640, margin: "0 auto", display: "flex", gap: 10 }}>
          <input
            type="text"
            required
            className="workspace-form-input"
            style={{ padding: "14px 18px", fontSize: 15, borderRadius: 12 }}
            placeholder={launcherTab === "website" ? (activeProject?.domain_name || "Enter a website domain (e.g. acmestore.com)") : "Enter target keyword query (e.g. ai writing tools)"}
            value={launcherInput}
            onChange={(e) => setLauncherInput(e.target.value)}
          />
          <button type="submit" className="seo-btn-primary" style={{ padding: "14px 26px", fontSize: 15, whiteSpace: "nowrap" }}>
            {launcherTab === "website" ? "Analyze Domain" : "Search Query"} <ArrowRight size={16} />
          </button>
        </form>
      </div>

      {/* ── 4 Flagship Tool Quick Launchers (Cards) ── */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)" }}>Core Workflow Tools</h3>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Direct access without page reloads</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {/* Card 1: Keyword Intelligence */}
          <AppLink
            href="/seo/tools/keyword-research"
            className="seo-pillar-card"
            style={{ padding: 20, textDecoration: "none" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="seo-pillar-icon-box" style={{ width: 40, height: 40, background: "linear-gradient(135deg, #ff6b35, #ff3d81)" }}>
                <Search size={20} />
              </div>
              <span className="workspace-dock-micro-badge orange">HOT</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>Keyword Intelligence</div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              100M+ queries, search intent AI, KD% and question clusters.
            </div>
          </AppLink>

          {/* Card 2: Site Audit */}
          <AppLink
            href="/seo/tools/site-audit"
            className="seo-pillar-card"
            style={{ padding: 20, textDecoration: "none" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="seo-pillar-icon-box" style={{ width: 40, height: 40, background: "linear-gradient(135deg, #10b981, #059669)" }}>
                <ShieldCheck size={20} />
              </div>
              <span className="workspace-dock-micro-badge green">
                {activeProject ? `${activeProject.health_score ?? 94}%` : "96%"}
              </span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>Technical Site Audit</div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Cloud crawler for 404s, Core Web Vitals, and index directives.
            </div>
          </AppLink>

          {/* Card 3: Rank Radar */}
          <AppLink
            href="/seo/tools/rank-tracker"
            className="seo-pillar-card"
            style={{ padding: 20, textDecoration: "none" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="seo-pillar-icon-box" style={{ width: 40, height: 40, background: "linear-gradient(135deg, #3b82f6, #1d4ed8)" }}>
                <TrendingUp size={20} />
              </div>
              <span className="workspace-dock-micro-badge green">▲ +4</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>SERP Rank Radar</div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Daily Google position movements, desktop &amp; mobile tracking.
            </div>
          </AppLink>

          {/* Card 4: AI Content Studio */}
          <AppLink
            href="/seo/tools/content-editor"
            className="seo-pillar-card"
            style={{ padding: 20, textDecoration: "none" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div className="seo-pillar-icon-box" style={{ width: 40, height: 40, background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}>
                <FileText size={20} />
              </div>
              <span className="workspace-dock-micro-badge orange">AI</span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", marginBottom: 4 }}>AI Content Studio</div>
            <div style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Real-time SEO content scoring, readability, and LSI checklist.
            </div>
          </AppLink>
        </div>
      </div>

      {/* ── Active Projects Portfolio Watchlist ── */}
      <div
        style={{
          borderRadius: 18,
          background: "var(--bg-surface)",
          border: "1px solid var(--border-color)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 22px",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FolderKanban size={17} color="var(--color-primary, #ff6b35)" />
            <strong style={{ fontSize: 15, color: "var(--text-primary)" }}>
              Your Added SEO Projects ({projects.length})
            </strong>
          </div>
          <AppLink
            href="/seo/projects"
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: "var(--color-primary, #ff6b35)",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            Manage All Projects <ExternalLink size={12} />
          </AppLink>
        </div>

        <div className="seo-mockup-table-wrap" style={{ border: "none" }}>
          {isLoadingProjects ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
              <RefreshCw size={20} className="animate-spin" style={{ margin: "0 auto 8px", color: "var(--color-primary)" }} />
              Loading your projects...
            </div>
          ) : projects.length === 0 ? (
            <div style={{ padding: "32px", textAlign: "center", color: "var(--text-secondary)", fontSize: 13 }}>
              No projects added yet. Click &quot;Add Project&quot; above to add your first client domain!
            </div>
          ) : (
            <table className="seo-mockup-table">
              <thead>
                <tr>
                  <th>Project &amp; Domain</th>
                  <th>Health Score</th>
                  <th>Tracked Keywords</th>
                  <th>Average Rank</th>
                  <th>Last Crawl</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => {
                  const isSelected = activeProject?.id === p.id;
                  return (
                    <tr key={p.id} style={{ background: isSelected ? "rgba(255,107,53,0.03)" : undefined }}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: "var(--bg-secondary)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "var(--color-primary, #ff6b35)",
                            }}
                          >
                            <Globe size={16} />
                          </div>
                          <div>
                            <strong>{p.project_name || p.domain_name}</strong>
                            <div style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>
                              {p.domain_name} {isSelected && <span style={{ color: "#10b981", fontWeight: 700 }}>• Active</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: 14, fontWeight: 800, color: (p.health_score ?? 90) >= 90 ? "#10b981" : "#f59e0b" }}>
                          {p.health_score ?? 90}%
                        </span>
                      </td>
                      <td>{p.tracked_keywords_count ?? 0} queries</td>
                      <td>
                        <span style={{ color: "#2563eb", fontWeight: 700 }}>
                          {p.average_rank ? `#${Number(p.average_rank).toFixed(1)}` : "Tracking..."}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                        {p.last_crawled_at ? new Date(p.last_crawled_at).toLocaleDateString() : "Just added"}
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => setActiveProject(p)}
                            style={{
                              padding: "4px 10px",
                              borderRadius: 6,
                              fontSize: 11.5,
                              fontWeight: 700,
                              cursor: "pointer",
                              border: isSelected ? "1px solid var(--color-primary)" : "1px solid var(--border-color)",
                              background: isSelected ? "rgba(255,107,53,0.1)" : "var(--bg-secondary)",
                              color: isSelected ? "var(--color-primary)" : "var(--text-primary)",
                            }}
                          >
                            {isSelected ? "Active Target" : "Select Target"}
                          </button>
                          <AppLink
                            href={`/seo/projects/${p.id}`}
                            style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", textDecoration: "none" }}
                          >
                            Details ↗
                          </AppLink>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
