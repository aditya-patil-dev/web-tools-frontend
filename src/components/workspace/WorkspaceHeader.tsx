"use client";

import React, { useState, useRef, useEffect } from "react";
import AppLink from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useAuth } from "@/context/AuthContext";
import {
  FolderKanban,
  ChevronDown,
  Search,
  Plus,
  Check,
  Globe,
  SlidersHorizontal,
  ExternalLink,
  Sparkles,
  User,
  LogOut,
  CreditCard,
  Building2,
} from "lucide-react";

export default function WorkspaceHeader() {
  const router = useRouter();
  const { user, workspace, credits, isAuthenticated, logout } = useAuth();
  const {
    projects,
    activeProject,
    setActiveProject,
    setIsCreateModalOpen,
    isUtilitiesOpen,
    setIsUtilitiesOpen,
    isLoadingProjects,
  } = useWorkspace();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [omnibarQuery, setOmnibarQuery] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredProjects = projects.filter(
    (p) =>
      (p.project_name || "").toLowerCase().includes(projectSearch.toLowerCase()) ||
      (p.domain_name || "").toLowerCase().includes(projectSearch.toLowerCase())
  );

  const handleOmnibarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!omnibarQuery.trim()) return;

    const query = omnibarQuery.trim();
    if (query.includes(".") && !query.includes(" ")) {
      router.push(`/seo/tools/domain-overview?domain=${encodeURIComponent(query)}`);
    } else {
      router.push(`/seo/tools/keyword-research?query=${encodeURIComponent(query)}`);
    }
  };

  const userInitial = user?.full_name
    ? user.full_name.charAt(0).toUpperCase()
    : user?.email
    ? user.email.charAt(0).toUpperCase()
    : "U";

  return (
    <header className="workspace-header">
      {/* ── Left: Brand & Dynamic Project Switcher ── */}
      <div className="workspace-header-left" ref={dropdownRef}>
        <AppLink href="/seo" className="workspace-brand-link">
          <span className="workspace-brand-dot" />
          <span>FusionTools</span>
          <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary, #ff6b35)" }}>
            SEO
          </span>
        </AppLink>

        {/* Dynamic Project Switcher Dropdown Button */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="project-switcher-btn"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
          >
            <Globe size={15} color="var(--color-primary, #ff6b35)" />
            <div style={{ textAlign: "left", lineHeight: 1.2 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 170 }}>
                {activeProject ? (activeProject.project_name || activeProject.domain_name) : (isLoadingProjects ? "Loading..." : "Select Project")}
              </div>
              <div className="project-switcher-domain" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 170 }}>
                {activeProject ? activeProject.domain_name : (projects.length === 0 ? "+ Add first domain" : "Switch project")}
              </div>
            </div>
            <ChevronDown size={14} style={{ color: "var(--text-secondary)" }} />
          </button>

          {/* Anchored Dropdown Menu */}
          {dropdownOpen && (
            <div className="project-dropdown-panel">
              {/* Search projects */}
              <div className="project-dropdown-search-wrap">
                <Search size={14} color="var(--text-secondary)" />
                <input
                  type="text"
                  placeholder="Search projects or domains..."
                  className="project-dropdown-search-input"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Quick Create Action */}
              <div style={{ padding: "6px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    setIsCreateModalOpen(true);
                  }}
                  className="project-dropdown-item"
                  style={{
                    color: "var(--color-primary, #ff6b35)",
                    fontWeight: 700,
                    width: "100%",
                    border: "none",
                    background: "rgba(255,107,53,0.06)",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Plus size={15} /> Add New SEO Project
                  </span>
                </button>
              </div>

              {/* Project items list */}
              <div className="project-dropdown-list">
                {isLoadingProjects ? (
                  <div style={{ padding: "16px", textAlign: "center", fontSize: 12, color: "var(--text-secondary)" }}>
                    Loading projects from cloud...
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div style={{ padding: "16px", textAlign: "center", fontSize: 12, color: "var(--text-secondary)" }}>
                    No projects found. Click above to add your first domain!
                  </div>
                ) : (
                  filteredProjects.map((p) => {
                    const isActive = activeProject?.id === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`project-dropdown-item ${isActive ? "active" : ""}`}
                        onClick={() => {
                          setActiveProject(p);
                          setDropdownOpen(false);
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700 }}>{p.project_name || p.domain_name}</div>
                          <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                            {p.domain_name} • Health: {p.health_score ?? 90}%
                          </div>
                        </div>
                        {isActive && <Check size={16} color="var(--color-primary, #ff6b35)" />}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Dropdown Footer: Manage All Projects */}
              <div className="project-dropdown-footer">
                <AppLink
                  href="/seo/projects"
                  onClick={() => setDropdownOpen(false)}
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <FolderKanban size={13} /> Manage All Projects ({projects.length})
                </AppLink>
                <ExternalLink size={12} color="var(--text-secondary)" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Center: Omnibar Universal Search ── */}
      <form onSubmit={handleOmnibarSubmit} className="workspace-omnibar">
        <Search size={14} color="var(--text-secondary)" />
        <input
          type="text"
          placeholder="Analyze any website URL or explore keyword..."
          className="workspace-omnibar-input"
          value={omnibarQuery}
          onChange={(e) => setOmnibarQuery(e.target.value)}
        />
        <button type="submit" className="workspace-omnibar-btn">
          Analyze
        </button>
      </form>

      {/* ── Right: Dynamic Plan Pill, Utilities Drawer Trigger, User Profile ── */}
      <div className="workspace-header-right">
        {/* Dynamic Credits / Plan Pill */}
        <AppLink
          href="/pricing"
          className="workspace-plan-pill"
          style={{ textDecoration: "none" }}
          title="Click to upgrade or add credits"
        >
          <Sparkles size={13} />
          <span>{credits > 0 ? `${credits} Credits` : "Free Plan"}</span>
        </AppLink>

        {/* Quick Utilities Slide-Over Toggle */}
        <button
          type="button"
          onClick={() => setIsUtilitiesOpen(!isUtilitiesOpen)}
          className={`workspace-tray-trigger-btn ${isUtilitiesOpen ? "active" : ""}`}
          title="Quick SEO Utilities Drawer"
        >
          <SlidersHorizontal size={14} color="var(--color-primary, #ff6b35)" />
          <span>Quick Utilities</span>
        </button>

        {/* Dynamic User Profile Avatar & Dropdown */}
        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((prev) => !prev)}
            title={user ? `${user.full_name} (${user.email})` : "Account Menu"}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #ff6b35, #ff8c42)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 800,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(255, 107, 53, 0.3)",
            }}
          >
            {userInitial}
          </button>

          {/* User Account Menu Dropdown */}
          {userMenuOpen && (
            <div className="user-profile-dropdown">
              {/* User Identity Header */}
              <div className="user-dropdown-header">
                <div className="user-dropdown-user-info">
                  <div className="user-dropdown-avatar">{userInitial}</div>
                  <div className="user-dropdown-meta">
                    <div className="user-dropdown-name">{user?.full_name || "Signed In User"}</div>
                    <div className="user-dropdown-email">{user?.email || ""}</div>
                  </div>
                </div>
                <div className="user-dropdown-workspace-badge">
                  <span>Workspace #{workspace?.id || 1}</span>
                  <span className="user-dropdown-badge-dot">•</span>
                  <span>{credits} Credits</span>
                </div>
              </div>

              {/* Account Links */}
              <div className="user-dropdown-items">
                <AppLink
                  href="/account"
                  onClick={() => setUserMenuOpen(false)}
                  className="user-dropdown-item"
                >
                  <span className="item-icon">
                    <User size={16} color="var(--color-primary, #ff6b35)" />
                  </span>
                  <span className="item-label">Account &amp; Profile</span>
                </AppLink>

                <AppLink
                  href="/pricing"
                  onClick={() => setUserMenuOpen(false)}
                  className="user-dropdown-item"
                >
                  <span className="item-icon">
                    <CreditCard size={16} color="#10b981" />
                  </span>
                  <span className="item-label">Billing &amp; Plans</span>
                </AppLink>

                <div className="user-dropdown-divider" />

                {/* Sign Out Action */}
                <button
                  type="button"
                  onClick={async () => {
                    setUserMenuOpen(false);
                    await logout();
                    router.push("/login");
                  }}
                  className="user-dropdown-item user-dropdown-item-danger"
                >
                  <span className="item-icon">
                    <LogOut size={16} />
                  </span>
                  <span className="item-label">Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
