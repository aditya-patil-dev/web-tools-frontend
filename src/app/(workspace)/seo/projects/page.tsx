"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import {
  fetchProjects,
  createProject,
  deleteProject,
  ProjectItem,
} from "@/lib/api/projects";
import UpgradeModal from "@/components/dialog/UpgradeModal";
import AuthPromptModal from "@/components/dialog/AuthPromptModal";
import {
  Globe,
  Plus,
  Search,
  TrendingUp,
  ShieldCheck,
  Trash2,
  ExternalLink,
  Sparkles,
  ArrowRight,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  FileText,
  Layers,
} from "lucide-react";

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

export default function ProjectsDashboardPage() {
  const router = useRouter();
  const { user, credits, isAuthenticated, refreshUser } = useAuth();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [domain, setDomain] = useState("");
  const [projectName, setProjectName] = useState("");
  const [country, setCountry] = useState("us");
  const [keywordsInput, setKeywordsInput] = useState(
    "ecommerce platform\nbest online store builder\nshopify alternatives"
  );
  const [agencyName, setAgencyName] = useState("My Digital Agency");
  const [isCreating, setIsCreating] = useState(false);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false);

  async function loadProjects() {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to load projects.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!domain.trim()) return;

    if (!isAuthenticated) {
      setIsAuthPromptOpen(true);
      return;
    }

    setIsCreating(true);
    setError(null);

    const parsedKeywords = keywordsInput
      .split(/[\n,]/)
      .map((k) => k.trim())
      .filter(Boolean);

    try {
      const res = await createProject({
        domain: domain.trim(),
        projectName: projectName.trim() || undefined,
        country,
        keywords: parsedKeywords,
        settings: {
          agencyName: agencyName.trim() || "Fusiontools Agency",
          emailAlerts: true,
          reportTitle: "SEO Performance & Technical Audit Report",
        },
      });

      setIsModalOpen(false);
      setDomain("");
      setProjectName("");
      if (isAuthenticated) {
        await refreshUser();
      }
      await loadProjects();
      if (res?.project?.id) {
        router.push(`/seo/projects/${res.project.id}`);
      }
    } catch (err: any) {
      if (err?.response?.status === 402) {
        setIsUpgradeOpen(true);
      } else if (err?.response?.status === 401) {
        setIsAuthPromptOpen(true);
      } else {
        setError(err?.response?.data?.message || err?.message || "Failed to create project.");
      }
    } finally {
      setIsCreating(false);
    }
  }

  async function handleDelete(projectId: number, domainName: string) {
    if (!confirm(`Are you sure you want to delete the project for "${domainName}"? This will delete all tracked keyword history.`)) {
      return;
    }

    try {
      await deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete project.");
    }
  }

  const filteredProjects = projects.filter(
    (p) =>
      p.domain_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.project_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ background: "var(--bg-secondary, #f8fafc)", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-secondary, #64748b)", marginBottom: 8 }}>
            <span>Fusiontools SEO Platform</span>
            <span>/</span>
            <span style={{ color: "#10b981", fontWeight: 600 }}>Workspace Client Projects</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary, #0f172a)", margin: 0, letterSpacing: "-0.02em" }}>
                SEO Projects Command Center
              </h1>
              <p style={{ color: "var(--text-secondary, #64748b)", marginTop: 6, fontSize: 15, margin: 0 }}>
                Manage tracked client websites, continuous keyword positions, technical health audits, and branded white-label reports.
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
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
                  <span>Credits: {credits ?? "..."}</span>
                </div>
              )}
              {isAuthenticated && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 18px",
                    borderRadius: 10,
                    border: "none",
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                    boxShadow: "0 4px 12px rgba(16, 185, 129, 0.2)",
                  }}
                >
                  <Plus size={16} />
                  <span>New SEO Project</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Not Logged In Banner */}
        {!isAuthenticated && (
          <div
            style={{
              background: "var(--card-bg, #ffffff)",
              borderRadius: 16,
              border: "1px solid var(--border-color, #e2e8f0)",
              padding: "36px 30px",
              textAlign: "center",
              boxShadow: "0 4px 12px -2px rgba(0,0,0,0.05)",
              marginBottom: 32,
            }}
          >
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "#10b981" }}>
              <FolderKanban size={28} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary, #0f172a)", marginBottom: 8 }}>
              Track Client Domains & Automated SEO Reports
            </h2>
            <p style={{ color: "var(--text-secondary, #64748b)", maxWidth: 540, margin: "0 auto 20px", fontSize: 14, lineHeight: 1.6 }}>
              Create an account or sign in to save client websites, monitor keyword movement over 90 days, run recursive site audits, and generate white-label PDF reports with your agency branding.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
              <Link
                href="/signup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 22px",
                  borderRadius: 10,
                  background: "#10b981",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: "none",
                }}
              >
                <span>Get Started (50 Free Credits)</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 20px",
                  borderRadius: 10,
                  background: "var(--bg-secondary, #f1f5f9)",
                  color: "var(--text-primary, #0f172a)",
                  fontWeight: 600,
                  fontSize: 14,
                  textDecoration: "none",
                }}
              >
                <span>Sign In</span>
              </Link>
            </div>
          </div>
        )}

        {/* Authenticated State */}
        {isAuthenticated && (
          <>
            {/* Search Bar */}
            {projects.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 20,
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ position: "relative", width: 320 }}>
                  <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects or domains..."
                    style={{
                      width: "100%",
                      padding: "8px 12px 8px 36px",
                      borderRadius: 10,
                      border: "1px solid var(--border-color, #cbd5e1)",
                      fontSize: 13,
                      background: "var(--bg-primary, #ffffff)",
                      color: "var(--text-primary, #0f172a)",
                      outline: "none",
                    }}
                  />
                </div>
                <span style={{ fontSize: 13, color: "var(--text-secondary, #64748b)" }}>
                  Showing {filteredProjects.length} of {projects.length} tracked projects
                </span>
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div style={{ padding: 60, textAlign: "center", color: "var(--text-secondary, #64748b)" }}>
                <RefreshCw size={24} className="animate-spin" style={{ margin: "0 auto 12px", color: "#10b981" }} />
                <span>Loading your workspace projects...</span>
              </div>
            )}

            {/* Empty Projects */}
            {!isLoading && projects.length === 0 && (
              <div
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: 16,
                  border: "1px solid var(--border-color, #e2e8f0)",
                  padding: "50px 30px",
                  textAlign: "center",
                }}
              >
                <FolderKanban size={38} style={{ color: "#10b981", margin: "0 auto 14px" }} />
                <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary, #0f172a)", marginBottom: 6 }}>
                  No SEO Projects Yet
                </h3>
                <p style={{ color: "var(--text-secondary, #64748b)", fontSize: 14, maxWidth: 440, margin: "0 auto 20px" }}>
                  Add your primary website or client domain to start tracking daily Google rankings, site health crawler audits, and generate white-label PDF reports.
                </p>
                <button
                  onClick={() => setIsModalOpen(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 22px",
                    borderRadius: 10,
                    border: "none",
                    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  <Plus size={16} />
                  <span>Create Your First Project</span>
                </button>
              </div>
            )}

            {/* Project Cards Grid */}
            {!isLoading && filteredProjects.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 20 }}>
                {filteredProjects.map((proj) => {
                  const health = proj.health_score;
                  let healthColor = "#ef4444";
                  if (health >= 80) healthColor = "#10b981";
                  else if (health >= 60) healthColor = "#f59e0b";

                  return (
                    <motion.div
                      key={proj.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        background: "var(--card-bg, #ffffff)",
                        borderRadius: 14,
                        border: "1px solid var(--border-color, #e2e8f0)",
                        padding: 22,
                        boxShadow: "0 2px 8px -1px rgba(0,0,0,0.04)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <div>
                        {/* Card Header */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 14 }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <Globe size={18} style={{ color: "#10b981" }} />
                              <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-primary, #0f172a)", margin: 0 }}>
                                {proj.domain_name}
                              </h3>
                              <span style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 700, padding: "2px 6px", borderRadius: 4, background: "#f1f5f9", color: "#64748b" }}>
                                {proj.target_country}
                              </span>
                            </div>
                            <span style={{ fontSize: 12, color: "var(--text-secondary, #64748b)", marginTop: 2, display: "block" }}>
                              {proj.project_name}
                            </span>
                          </div>

                          <button
                            onClick={() => handleDelete(proj.id, proj.domain_name)}
                            style={{
                              border: "none",
                              background: "none",
                              cursor: "pointer",
                              color: "#94a3b8",
                              padding: 4,
                            }}
                            title="Delete Project"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        {/* KPI Metrics */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, padding: "12px 10px", borderRadius: 10, background: "var(--bg-secondary, #f8fafc)", marginBottom: 16 }}>
                          <div style={{ textAlign: "center" }}>
                            <span style={{ fontSize: 11, color: "var(--text-secondary, #64748b)", display: "block" }}>Health</span>
                            <strong style={{ fontSize: 15, color: healthColor }}>{proj.health_score}/100</strong>
                          </div>
                          <div style={{ textAlign: "center", borderLeft: "1px solid var(--border-color, #e2e8f0)", borderRight: "1px solid var(--border-color, #e2e8f0)" }}>
                            <span style={{ fontSize: 11, color: "var(--text-secondary, #64748b)", display: "block" }}>Avg Rank</span>
                            <strong style={{ fontSize: 15, color: "var(--text-primary, #0f172a)" }}>
                              {proj.average_rank ? `#${proj.average_rank}` : "N/A"}
                            </strong>
                          </div>
                          <div style={{ textAlign: "center" }}>
                            <span style={{ fontSize: 11, color: "var(--text-secondary, #64748b)", display: "block" }}>Keywords</span>
                            <strong style={{ fontSize: 15, color: "#10b981" }}>{proj.tracked_keywords_count}</strong>
                          </div>
                        </div>

                        {/* White-Label tag */}
                        {proj.settings?.agencyName && (
                          <div style={{ fontSize: 11, color: "var(--text-secondary, #94a3b8)", marginBottom: 14 }}>
                            Agency: <strong style={{ color: "var(--text-secondary, #64748b)" }}>{proj.settings.agencyName}</strong>
                          </div>
                        )}
                      </div>

                      {/* Card Footer Link */}
                      <Link
                        href={`/seo/projects/${proj.id}`}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          width: "100%",
                          padding: "9px 14px",
                          borderRadius: 8,
                          background: "var(--bg-secondary, #f1f5f9)",
                          color: "var(--text-primary, #0f172a)",
                          fontWeight: 600,
                          fontSize: 13,
                          textDecoration: "none",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span>Open Project Dashboard</span>
                        <ArrowRight size={14} />
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Create Project Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 9999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(4px)",
                padding: 16,
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{
                  background: "var(--card-bg, #ffffff)",
                  borderRadius: 16,
                  padding: 28,
                  width: "100%",
                  maxWidth: 540,
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
                  position: "relative",
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
                      <FolderKanban size={18} />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: "var(--text-primary, #0f172a)" }}>
                      Create New SEO Project
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    style={{ border: "none", background: "none", cursor: "pointer", color: "#94a3b8" }}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateProject}>
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                      Target Website Domain *
                    </label>
                    <input
                      type="text"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      placeholder="e.g. shopify.com or yoursite.com"
                      required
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

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                        Project Name
                      </label>
                      <input
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder="e.g. Shopify Store"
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

                    <div>
                      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                        Country / Market
                      </label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "10px 14px",
                          borderRadius: 8,
                          border: "1px solid var(--border-color, #cbd5e1)",
                          fontSize: 14,
                          background: "var(--bg-primary, #ffffff)",
                          color: "var(--text-primary, #0f172a)",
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

                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary, #475569)", marginBottom: 6 }}>
                      Agency Name (For White-Label PDF Reports)
                    </label>
                    <input
                      type="text"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="e.g. Apex Digital Marketing"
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
                      Keywords to Track (One per line)
                    </label>
                    <textarea
                      value={keywordsInput}
                      onChange={(e) => setKeywordsInput(e.target.value)}
                      rows={3}
                      placeholder="ecommerce platform&#10;best online store&#10;sell online"
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: 8,
                        border: "1px solid var(--border-color, #cbd5e1)",
                        fontSize: 13,
                        fontFamily: "monospace",
                        background: "var(--bg-primary, #ffffff)",
                        color: "var(--text-primary, #0f172a)",
                        outline: "none",
                        resize: "vertical",
                      }}
                    />
                  </div>

                  {error && (
                    <div style={{ marginBottom: 14, padding: 10, borderRadius: 8, background: "#fee2e2", color: "#b91c1c", fontSize: 12 }}>
                      {error}
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      style={{
                        padding: "9px 16px",
                        borderRadius: 8,
                        border: "1px solid var(--border-color, #cbd5e1)",
                        background: "var(--bg-secondary, #f8fafc)",
                        color: "var(--text-secondary, #475569)",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isCreating || !domain.trim()}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "9px 20px",
                        borderRadius: 8,
                        border: "none",
                        background: isCreating ? "#94a3b8" : "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: isCreating ? "not-allowed" : "pointer",
                      }}
                    >
                      {isCreating ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={14} />}
                      <span>{isCreating ? "Setting up..." : "Create Project"}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Upgrade Modal */}
        <UpgradeModal
          isOpen={isUpgradeOpen}
          onClose={() => setIsUpgradeOpen(false)}
          requiredCredits={1}
          toolName="Workspace SEO Projects"
        />

        {/* Guest Auth Prompt Modal */}
        <AuthPromptModal
          isOpen={isAuthPromptOpen}
          onClose={() => setIsAuthPromptOpen(false)}
          toolName="Workspace SEO Projects"
          actionTitle="Create & Manage SEO Projects"
          description="Create your free account to track client domains, automate weekly rank tracking, and generate white-label PDF reports with 50 free credits."
          redirectUrl="/seo/projects"
        />
      </div>
    </div>
  );
}
