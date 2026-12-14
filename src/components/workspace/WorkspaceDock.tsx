"use client";

import React from "react";
import AppLink from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useTheme } from "next-themes";
import {
  LayoutDashboard,
  Search,
  Globe,
  ShieldCheck,
  TrendingUp,
  FileText,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  HelpCircle,
  SlidersHorizontal,
  User,
} from "lucide-react";

export default function WorkspaceDock() {
  const pathname = usePathname();
  const { isDockCollapsed, setIsDockCollapsed, activeProject, setIsUtilitiesOpen } = useWorkspace();
  const { theme, setTheme } = useTheme();

  const navItems = [
    {
      label: "Workspace Home",
      shortLabel: "Home",
      href: "/seo/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      label: "Keyword Intel",
      shortLabel: "Keywords",
      href: "/seo/tools/keyword-research",
      icon: <Search size={18} />,
      badge: "HOT",
      badgeType: "orange",
    },
    {
      label: "Domain Overview",
      shortLabel: "Domain",
      href: "/seo/tools/domain-overview",
      icon: <Globe size={18} />,
      badge: "NEW",
      badgeType: "orange",
    },
    {
      label: "Site Health Audit",
      shortLabel: "Audit",
      href: "/seo/tools/site-audit",
      icon: <ShieldCheck size={18} />,
      badge: activeProject ? `${activeProject.health_score ?? 94}%` : "96%",
      badgeType: "green",
    },
    {
      label: "SERP Rank Radar",
      shortLabel: "Ranks",
      href: "/seo/tools/rank-tracker",
      icon: <TrendingUp size={18} />,
      badge: "▲ +4",
      badgeType: "green",
    },
    {
      label: "AI Content Studio",
      shortLabel: "Content",
      href: "/seo/tools/content-editor",
      icon: <FileText size={18} />,
      badge: "AI",
      badgeType: "orange",
    },
    {
      label: "Projects Portfolio",
      shortLabel: "Projects",
      href: "/seo/projects",
      icon: <FolderKanban size={18} />,
    },
    {
      label: "Account & Billing",
      shortLabel: "Account",
      href: "/account",
      icon: <User size={18} />,
    },
  ];

  return (
    <aside className={`workspace-dock ${!isDockCollapsed ? "expanded" : ""}`}>
      {/* ── Workflow Navigation Items ── */}
      <div className="workspace-dock-items">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/seo/dashboard" && pathname?.startsWith(item.href));
          return (
            <AppLink
              key={item.href}
              href={item.href}
              className={`workspace-dock-item ${isActive ? "active" : ""}`}
              title={item.label}
            >
              <span style={{ display: "inline-flex", flexShrink: 0 }}>{item.icon}</span>
              {!isDockCollapsed && <span>{item.label}</span>}
              {!isDockCollapsed && item.badge && (
                <span className={`workspace-dock-micro-badge ${item.badgeType || "orange"}`}>
                  {item.badge}
                </span>
              )}
            </AppLink>
          );
        })}
      </div>

      {/* ── Bottom Utility Actions ── */}
      <div className="workspace-dock-bottom">
        {/* Toggle Utilities Tray */}
        <button
          type="button"
          onClick={() => setIsUtilitiesOpen(true)}
          className="workspace-dock-item"
          style={{ border: "none", background: "none", cursor: "pointer", width: "100%" }}
          title="Free Browser Utilities"
        >
          <SlidersHorizontal size={18} />
          {!isDockCollapsed && <span>Quick Utilities</span>}
        </button>

        {/* Theme Mode Toggle */}
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="workspace-dock-item"
          style={{ border: "none", background: "none", cursor: "pointer", width: "100%" }}
          title="Toggle Theme"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          {!isDockCollapsed && <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>}
        </button>

        {/* Collapse / Expand Toggle */}
        <button
          type="button"
          onClick={() => setIsDockCollapsed((prev) => !prev)}
          className="workspace-dock-item"
          style={{ border: "none", background: "none", cursor: "pointer", width: "100%" }}
          title={isDockCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isDockCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!isDockCollapsed && <span>Collapse Dock</span>}
        </button>
      </div>
    </aside>
  );
}
