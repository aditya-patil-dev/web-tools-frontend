"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import AppLink from "@/components/common/AppLink";
import DynamicIcon from "@/components/ui/DynamicIcon";
import {
  MEGA_NAV_CATEGORIES,
  NavCategory,
  NavTool,
} from "./mega-nav.config";
import { MASTER_TOOLS, MasterTool } from "@/config/tools-registry";
import {
  LuChevronDown,
  LuSearch,
  LuSparkles,
  LuArrowRight,
  LuShieldCheck,
  LuMenu,
  LuX,
  LuTrendingUp,
  LuFileText,
  LuImage,
  LuCode,
  LuCheck,
  LuFlame,
  LuLayers,
  LuUser,
  LuLogOut,
  LuSlidersHorizontal,
} from "react-icons/lu";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  config?: {
    logoText?: string;
    logoHighlight?: string;
    ctaText?: string;
    ctaHref?: string;
    topNavItems?: { label: string; href: string }[];
  };
}

export default function Navbar({ config }: NavbarProps) {
  const router = useRouter();
  const { user, credits, logout, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const isHomepage = pathname === "/";
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  useEffect(() => {
    if (!isHomepage) {
      setIsScrolledPastHero(true);
      return;
    }
    const handleScroll = () => {
      setIsScrolledPastHero(window.scrollY > 340);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHomepage]);

  // Top announcement state
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  // Mega-menu state
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("image-tools");
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Unified Navbar Search State (Interactive & Anchored)
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<string>("all");
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCategory, setMobileCategory] = useState<string>("all");
  const [mobileExpandedSubCat, setMobileExpandedSubCat] = useState<string | null>("img-compress-convert");

  // Config fallbacks
  const logoText = config?.logoText ?? "Fusion";
  const logoHighlight = config?.logoHighlight ?? "Tools";
  const ctaText = config?.ctaText ?? "Explore All Tools";
  const ctaHref = config?.ctaHref ?? "/tools";

  // Static top nav items (About & Contact removed from navbar)
  const rawTopNavItems = config?.topNavItems ?? [];
  const topNavItems = useMemo(() => {
    return rawTopNavItems.filter((item) => {
      const label = item.label.toLowerCase().trim();
      const href = item.href.toLowerCase().trim();
      return (
        label !== "about" &&
        label !== "contact" &&
        label !== "contact us" &&
        label !== "contact-us" &&
        href !== "/about" &&
        href !== "/contact-us" &&
        href !== "/contact"
      );
    });
  }, [rawTopNavItems]);

  // Active Category Data for Mega-Menu
  const activeCategory = useMemo(() => {
    return (
      MEGA_NAV_CATEGORIES.find((c) => c.slug === activeCategorySlug) ||
      MEGA_NAV_CATEGORIES[0]
    );
  }, [activeCategorySlug]);

  // Mega-Menu Hover Handlers with Intent Delay
  const handleTriggerEnter = (categorySlug?: string) => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    if (categorySlug) {
      setActiveCategorySlug(categorySlug);
    }
    setMegaMenuOpen(true);
  };

  const handleMenuEnter = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
  };

  const handleMouseLeave = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 200);
  };

  // Keyboard shortcut listener for Search (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMegaMenuOpen(false);
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Click outside to dismiss search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };

    if (searchOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [searchOpen]);

  // Close search and mega-menu on navigation
  useEffect(() => {
    setSearchOpen(false);
    setMegaMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Filter tools for Search Dropdown (50+ tools with keyword, title & category match)
  const filteredSearchTools = useMemo(() => {
    let list = MASTER_TOOLS;
    if (searchCategory !== "all") {
      list = list.filter((t) => t.category === searchCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.shortDescription.toLowerCase().includes(q) ||
          t.categoryLabel.toLowerCase().includes(q) ||
          t.keywords.some((k) => k.toLowerCase().includes(q))
      );
      return list.slice(0, 10);
    }
    // Default empty query: Return trending & popular flagship tools
    return list
      .filter((t) => t.badge === "HOT" || t.badge === "POPULAR" || t.badge === "FAST" || t.badge === "AI POWERED")
      .slice(0, 8);
  }, [searchQuery, searchCategory]);

  // Keyboard navigation for search dropdown
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (filteredSearchTools.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedSearchIndex((prev) => (prev + 1) % filteredSearchTools.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedSearchIndex((prev) => (prev - 1 + filteredSearchTools.length) % filteredSearchTools.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredSearchTools[selectedSearchIndex];
      if (target) {
        setSearchOpen(false);
        searchInputRef.current?.blur();
        router.push(target.href);
      }
    } else if (e.key === "Escape") {
      setSearchOpen(false);
      searchInputRef.current?.blur();
    }
  };

  return (
    <>
      {/* ── 1. Top Announcement Bar ── */}
      {showAnnouncement && (
        <div className="announce-strip">
          <AppLink href="/seo/tools/keyword-research" className="announce-inner-link">
            <span className="announce-pill">New Flagship</span>
            <span>Free Keyword Research & Intent Tool is live — Explore search volumes & KD%</span>
            <span className="announce-arrow">→</span>
          </AppLink>
          <button
            className="announce-dismiss"
            onClick={(e) => {
              e.stopPropagation();
              setShowAnnouncement(false);
            }}
            aria-label="Dismiss announcement"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── 2. Streamlined 2-Tier Modern Navigation Bar ── */}
      <header className="modern-nav-wrapper">
        {/* Tier 1: Main Top Row (Logo | Full-Width Center Search | Auth Actions) */}
        <div className="modern-nav-top-row">
          <div className="modern-nav-top-container">
            {/* Left: Brand Logo */}
            <AppLink href="/" className="modern-nav-logo" onClick={() => setMegaMenuOpen(false)}>
              <span className="modern-logo-dot" />
              <span>{logoText}</span>
              <span>{logoHighlight}</span>
            </AppLink>

            {/* Center: Full-Width Prominent Interactive Search Bar */}
            <div className="modern-nav-center-search" ref={searchContainerRef}>
              <div className={`nav-search-input-wrapper ${searchOpen ? "is-focused" : ""}`}>
                <LuSearch size={16} className="search-bar-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!searchOpen) setSearchOpen(true);
                    setSelectedSearchIndex(0);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search 50+ tools, image converters, SEO utilities..."
                  className="nav-search-input"
                  aria-label="Search tools"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="nav-search-clear-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchQuery("");
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search query"
                  >
                    <LuX size={13} />
                  </button>
                )}
              </div>

              {/* Anchored Live Search Dropdown Panel */}
              {searchOpen && (
                <div className="nav-search-dropdown-panel" onKeyDown={handleSearchKeyDown}>
                  {/* Category Filter Pills */}
                  <div className="nav-search-filter-pills">
                    {[
                      { id: "all", label: "All Tools" },
                      { id: "seo-platform", label: "SEO" },
                      { id: "seo-utilities", label: "SEO Utilities" },
                      { id: "image-tools", label: "Image Tools" },
                      { id: "pdf-tools", label: "PDF Tools" },
                      { id: "developer-tools", label: "Dev & Code" },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          setSearchCategory(pill.id);
                          setSelectedSearchIndex(0);
                        }}
                        className={`nav-search-pill ${searchCategory === pill.id ? "active" : ""}`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>

                  {/* Results List */}
                  <div className="nav-search-results-list">
                    <div className="nav-search-section-label">
                      <span>{searchQuery.trim() ? "Matching Tools" : "🔥 Popular & Trending Tools"}</span>
                      <span>{filteredSearchTools.length} {filteredSearchTools.length === 1 ? "tool" : "tools"}</span>
                    </div>

                    {filteredSearchTools.length > 0 ? (
                      filteredSearchTools.map((tool, idx) => {
                        const isSelected = idx === selectedSearchIndex;
                        return (
                          <AppLink
                            key={tool.id}
                            href={tool.href}
                            className={`nav-search-item ${isSelected ? "is-selected" : ""}`}
                            onClick={() => {
                              setSearchOpen(false);
                              searchInputRef.current?.blur();
                            }}
                            onMouseEnter={() => setSelectedSearchIndex(idx)}
                          >
                            <div className="nav-search-item-left">
                              <div className="nav-search-item-icon">
                                <DynamicIcon name={tool.icon} size={16} fallback={<LuSparkles size={14} />} />
                              </div>
                              <div className="nav-search-item-content">
                                <div className="nav-search-item-title-row">
                                  <span className="nav-search-item-title">{tool.title}</span>
                                  {tool.badge && (
                                    <span className="mega-tool-badge">{tool.badge}</span>
                                  )}
                                  <span className="nav-search-item-cat-tag">
                                    {tool.categoryLabel}
                                  </span>
                                </div>
                                <span className="nav-search-item-desc">{tool.shortDescription}</span>
                              </div>
                            </div>
                            <LuArrowRight size={14} className="nav-search-item-arrow" />
                          </AppLink>
                        );
                      })
                    ) : (
                      <div className="nav-search-empty-state">
                        <LuSearch size={22} style={{ color: "var(--text-tertiary)", margin: "0 auto 8px" }} />
                        <p style={{ margin: "0 0 4px", fontWeight: 700, color: "var(--text-primary)" }}>
                          No tools found matching &quot;{searchQuery}&quot;
                        </p>
                        <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)" }}>
                          Try searching &quot;compress&quot;, &quot;keyword&quot;, &quot;pdf&quot;, or &quot;mockup&quot;.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Dropdown Footer */}
                  <div className="nav-search-footer">
                    <span>Use <kbd>↑</kbd> <kbd>↓</kbd> to navigate · <kbd>↵</kbd> to select · <kbd>ESC</kbd> to close</span>
                    <AppLink
                      href="/tools"
                      style={{ color: "var(--color-primary, #ff6b35)", fontWeight: 700, textDecoration: "none" }}
                      onClick={() => setSearchOpen(false)}
                    >
                      All 50+ Tools →
                    </AppLink>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Auth & Account Actions */}
            <div className="modern-nav-right">
              {/* Desktop Auth & Actions */}
              {isAuthenticated ? (
                <div className="desktop-nav-only" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <AppLink
                    href="/pricing"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "5px 12px",
                      background: "rgba(255, 107, 53, 0.1)",
                      color: "#ff6b35",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: 600,
                      textDecoration: "none",
                      border: "1px solid rgba(255, 107, 53, 0.25)",
                    }}
                    title="Your Available Credits"
                  >
                    <LuSparkles size={13} />
                    <span>{credits} Credits</span>
                  </AppLink>
                  <AppLink
                    href="/account"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      textDecoration: "none",
                      padding: "4px 8px",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                    title="Manage Account & Billing"
                  >
                    <span
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12px",
                        fontWeight: 700,
                      }}
                    >
                      {user?.full_name?.charAt(0).toUpperCase() || "U"}
                    </span>
                    <span style={{ maxWidth: "90px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {user?.full_name?.split(" ")[0] || "Account"}
                    </span>
                  </AppLink>
                  <button
                    type="button"
                    onClick={() => logout()}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--text-secondary)",
                      cursor: "pointer",
                      padding: "4px",
                      display: "flex",
                      alignItems: "center",
                    }}
                    title="Sign Out"
                  >
                    <LuLogOut size={16} />
                  </button>
                </div>
              ) : (
                <div className="desktop-nav-only" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AppLink
                    href="/login"
                    style={{
                      fontSize: "13.5px",
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      textDecoration: "none",
                      padding: "6px 14px",
                      borderRadius: "8px",
                    }}
                  >
                    Sign In
                  </AppLink>
                  <AppLink
                    href="/signup"
                    className="nav-cta-btn"
                    style={{
                      padding: "7px 16px",
                      fontSize: "13.5px",
                    }}
                  >
                    <span>Started Free</span>
                    <LuArrowRight size={13} />
                  </AppLink>
                </div>
              )}

              {/* Mobile Hamburger Toggle */}
              <button
                type="button"
                className="mobile-nav-toggle"
                onClick={() => setMobileOpen(true)}
                aria-label="Open mobile navigation menu"
              >
                <LuMenu size={22} />
              </button>
            </div>
          </div>
        </div>

        {/* Tier 2: Category Navigation Strip */}
        <div className="modern-nav-substrip">
          <div className="modern-nav-substrip-container">
            <nav className="modern-nav-category-links">
              {/* Primary Mega-Menu Trigger: "All Tools" */}
              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter()}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  className={`nav-substrip-btn ${megaMenuOpen ? "active" : ""}`}
                  onClick={() => setMegaMenuOpen((prev) => !prev)}
                  aria-expanded={megaMenuOpen}
                  aria-label="Open Tools Mega-Menu"
                >
                  <LuLayers size={14} />
                  <span>All Tools</span>
                  <LuChevronDown size={13} className="trigger-chevron" />
                </button>
              </div>

              {/* Direct Category Hover Triggers */}
              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter("image-tools")}
                onMouseLeave={handleMouseLeave}
              >
                <AppLink
                  href="/tools/image-tools"
                  className={`nav-substrip-btn ${megaMenuOpen && activeCategorySlug === "image-tools" ? "active" : ""}`}
                >
                  <LuImage size={14} />
                  <span>Image</span>
                </AppLink>
              </div>

              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter("pdf-tools")}
                onMouseLeave={handleMouseLeave}
              >
                <AppLink
                  href="/tools/pdf-tools"
                  className={`nav-substrip-btn ${megaMenuOpen && activeCategorySlug === "pdf-tools" ? "active" : ""}`}
                >
                  <LuFileText size={14} />
                  <span>PDF</span>
                </AppLink>
              </div>

              {/* SEO (Cloud Platform Suite) */}
              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter("seo")}
                onMouseLeave={handleMouseLeave}
              >
                <AppLink
                  href="/seo/tools/keyword-research"
                  className={`nav-substrip-btn ${megaMenuOpen && activeCategorySlug === "seo" ? "active" : ""}`}
                >
                  <LuTrendingUp size={14} />
                  <span>SEO</span>
                  <span className="nav-pill-badge badge-hot">HOT</span>
                </AppLink>
              </div>

              {/* SEO Utilities (Free Browser Tools) */}
              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter("seo-utilities")}
                onMouseLeave={handleMouseLeave}
              >
                <AppLink
                  href="/tools/seo-tools"
                  className={`nav-substrip-btn ${megaMenuOpen && activeCategorySlug === "seo-utilities" ? "active" : ""}`}
                >
                  <LuSlidersHorizontal size={14} />
                  <span>SEO Utilities</span>
                </AppLink>
              </div>

              <div
                className="nav-trigger-wrap"
                onMouseEnter={() => handleTriggerEnter("developer-tools")}
                onMouseLeave={handleMouseLeave}
              >
                <AppLink
                  href="/tools/developer-tools"
                  className={`nav-substrip-btn ${megaMenuOpen && activeCategorySlug === "developer-tools" ? "active" : ""}`}
                >
                  <LuCode size={14} />
                  <span>Dev & Text</span>
                </AppLink>
              </div>

              {/* Dedicated Flagship Special Menu: Keyword Research */}
              <div className="nav-trigger-wrap">
                <AppLink
                  href="/keyword-research"
                  className="nav-substrip-btn nav-substrip-flagship"
                  onClick={() => setMegaMenuOpen(false)}
                >
                  <LuSparkles size={14} className="flagship-star-icon" />
                  <span>Keyword Research</span>
                  <span className="nav-pill-badge badge-flagship-vip">HOT</span>
                </AppLink>
              </div>

              {/* Static pages */}
              {topNavItems.map((item) => (
                <AppLink
                  key={item.label}
                  href={item.href}
                  className="nav-substrip-btn"
                  onClick={() => setMegaMenuOpen(false)}
                >
                  <span>{item.label}</span>
                </AppLink>
              ))}
            </nav>
          </div>
        </div>

        {/* ── 3. The Interactive Glassmorphic Mega-Menu Panel ── */}
        {megaMenuOpen && (
          <div
            className="mega-menu-overlay-panel"
            onMouseEnter={handleMenuEnter}
            onMouseLeave={handleMouseLeave}
          >
            <div className="mega-menu-inner-grid">
              {/* Column 1: Left Categories Rail */}
              <div className="mega-categories-rail">
                <span className="mega-rail-label">Categories</span>
                {MEGA_NAV_CATEGORIES.map((cat) => {
                  const isActive = cat.slug === activeCategorySlug;
                  const totalCount = cat.subCategories.reduce(
                    (acc, sub) => acc + sub.tools.length,
                    0
                  );
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseEnter={() => setActiveCategorySlug(cat.slug)}
                      onClick={() => setActiveCategorySlug(cat.slug)}
                      className={`mega-cat-tab-btn ${isActive ? "active" : ""}`}
                    >
                      <div className="mega-cat-tab-left">
                        <DynamicIcon name={cat.icon} size={16} fallback={<span>📁</span>} />
                        <span>{cat.label}</span>
                      </div>
                      <span className="mega-cat-count">{totalCount}</span>
                    </button>
                  );
                })}

                <AppLink
                  href="/tools"
                  className="mega-rail-all-tools-link"
                  onClick={() => setMegaMenuOpen(false)}
                >
                  <LuLayers size={15} />
                  <span>View All 25+ Directory →</span>
                </AppLink>
              </div>

              {/* Column 2: Center Sub-Categories & Tools Matrix */}
              <div className="mega-tools-matrix">
                <div className="mega-category-header">
                  <div className="mega-cat-title">
                    <DynamicIcon name={activeCategory.icon} size={20} fallback={<span>📁</span>} />
                    <span>{activeCategory.label}</span>
                  </div>
                  <AppLink
                    href={activeCategory.href}
                    className="mega-view-category-link"
                    onClick={() => setMegaMenuOpen(false)}
                  >
                    <span>Browse {activeCategory.label} Hub</span>
                    <LuArrowRight size={13} />
                  </AppLink>
                </div>

                {/* Sub-Categories Grid */}
                <div className="mega-subcats-grid">
                  {activeCategory.subCategories.map((subcat) => (
                    <div key={subcat.id} className="mega-subcat-group">
                      <span className="mega-subcat-heading">{subcat.title}</span>
                      {subcat.tools.map((tool) => (
                        <AppLink
                          key={tool.id}
                          href={tool.href}
                          className="mega-tool-item-link"
                          onClick={() => setMegaMenuOpen(false)}
                        >
                          <div className="mega-tool-icon-wrap">
                            <DynamicIcon
                              name={tool.icon}
                              size={16}
                              fallback={<LuSparkles size={14} />}
                            />
                          </div>
                          <div className="mega-tool-text-content">
                            <div className="mega-tool-title-row">
                              <span className="mega-tool-title">{tool.title}</span>
                              {tool.badge && (
                                <span className="mega-tool-badge">{tool.badge}</span>
                              )}
                            </div>
                            <span className="mega-tool-desc">{tool.shortDescription}</span>
                          </div>
                        </AppLink>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 3: Right Featured Spotlight Card */}
              <div className="mega-spotlight-col">
                <div className="mega-spotlight-card">
                  <div className="spotlight-eyebrow">
                    <span className="spotlight-pill">
                      {activeCategory.featured.badge}
                    </span>
                    <span className="spotlight-privacy-chip">
                      <LuShieldCheck size={13} />
                      <span>100% In-Browser</span>
                    </span>
                  </div>

                  <div className="spotlight-body">
                    <h4>{activeCategory.featured.title}</h4>
                    <div className="spotlight-tagline">
                      {activeCategory.featured.tagline}
                    </div>
                    <p className="spotlight-desc">
                      {activeCategory.featured.description}
                    </p>
                  </div>

                  <AppLink
                    href={activeCategory.featured.href}
                    className="spotlight-cta-btn"
                    onClick={() => setMegaMenuOpen(false)}
                  >
                    <span>{activeCategory.featured.cta}</span>
                    <LuArrowRight size={14} />
                  </AppLink>
                </div>
              </div>
            </div>

            {/* Bottom Assurance Bar */}
            <div className="mega-bottom-assurance-bar">
              <div className="mega-assurance-inner">
                <div className="mega-assurance-chips">
                  <span className="mega-assurance-chip">
                    <LuShieldCheck size={14} color="#10b981" />
                    <span>Zero Server Uploads · Files Process in Browser Memory</span>
                  </span>
                  <span className="mega-assurance-chip">
                    <LuSparkles size={14} color="#ff6b35" />
                    <span>Instant WebAssembly Speed</span>
                  </span>
                </div>
                <AppLink
                  href="/tools"
                  style={{ color: "var(--color-primary)", fontWeight: 700, textDecoration: "none" }}
                  onClick={() => setMegaMenuOpen(false)}
                >
                  Explore Complete Directory (25+ Tools) →
                </AppLink>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ── 4. Mobile & Tablet App Drawer ── */}
      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className={`mobile-app-drawer ${mobileOpen ? "open" : ""}`}>
        {/* Drawer Header */}
        <div className="drawer-header">
          <AppLink
            href="/"
            className="modern-nav-logo"
            onClick={() => setMobileOpen(false)}
          >
            <span className="modern-logo-dot" />
            <span>{logoText}</span>
            <span>{logoHighlight}</span>
          </AppLink>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close mobile menu"
          >
            <LuX size={18} />
          </button>
        </div>

        {/* Mobile Drawer VIP Flagship Card */}
        <div style={{ padding: "8px 16px 12px" }}>
          <AppLink
            href="/keyword-research"
            className="drawer-flagship-card"
            onClick={() => setMobileOpen(false)}
          >
            <div className="drawer-flagship-left">
              <span className="drawer-flagship-icon-box">
                <LuSparkles size={16} />
              </span>
              <div>
                <div className="drawer-flagship-title-row">
                  <strong>Keyword Research</strong>
                  <span className="nav-pill-badge badge-flagship-vip">HOT</span>
                </div>
                <p className="drawer-flagship-desc">Search volume, intent clusters & KD% difficulty</p>
              </div>
            </div>
            <LuArrowRight size={15} className="drawer-flagship-arrow" />
          </AppLink>
        </div>

        {/* Drawer Category Swipe Strip */}
        <div className="drawer-category-strip">
          <button
            type="button"
            onClick={() => setMobileCategory("all")}
            className={`drawer-cat-pill ${mobileCategory === "all" ? "active" : ""}`}
          >
            All Categories
          </button>
          {MEGA_NAV_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setMobileCategory(cat.slug);
                if (cat.subCategories[0]) {
                  setMobileExpandedSubCat(cat.subCategories[0].id);
                }
              }}
              className={`drawer-cat-pill ${mobileCategory === cat.slug ? "active" : ""}`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Drawer Body Scroll */}
        <div className="drawer-body-scroll">
          {MEGA_NAV_CATEGORIES.filter(
            (c) => mobileCategory === "all" || c.slug === mobileCategory
          ).map((cat) => (
            <div key={cat.id} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 4px 2px" }}>
                <span style={{ fontSize: "13px", fontWeight: 800, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {cat.label}
                </span>
                <AppLink
                  href={cat.href}
                  onClick={() => setMobileOpen(false)}
                  style={{ fontSize: "11.5px", color: "var(--text-tertiary)", textDecoration: "none" }}
                >
                  View All →
                </AppLink>
              </div>

              {cat.subCategories.map((subcat) => {
                const isExpanded = mobileExpandedSubCat === subcat.id;
                return (
                  <div key={subcat.id} className="drawer-subcat-card">
                    <button
                      type="button"
                      className="drawer-subcat-toggle"
                      onClick={() =>
                        setMobileExpandedSubCat(isExpanded ? null : subcat.id)
                      }
                    >
                      <span>{subcat.title} ({subcat.tools.length})</span>
                      <LuChevronDown
                        size={14}
                        style={{
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.2s ease",
                        }}
                      />
                    </button>

                    {isExpanded && (
                      <div className="drawer-subcat-content">
                        {subcat.tools.map((tool) => (
                          <AppLink
                            key={tool.id}
                            href={tool.href}
                            className="drawer-tool-link"
                            onClick={() => setMobileOpen(false)}
                          >
                            <DynamicIcon name={tool.icon} size={15} fallback={<LuSparkles size={14} />} />
                            <span>{tool.title}</span>
                            {tool.badge && (
                              <span className="mega-tool-badge" style={{ marginLeft: "auto" }}>
                                {tool.badge}
                              </span>
                            )}
                          </AppLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          {/* Static Pages Links */}
          <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px", borderTop: "1px solid var(--border-primary)", paddingTop: "14px" }}>
            {topNavItems.map((item) => (
              <AppLink
                key={item.label}
                href={item.href}
                className="drawer-tool-link"
                onClick={() => setMobileOpen(false)}
              >
                <span>{item.label}</span>
              </AppLink>
            ))}
          </div>
        </div>

        {/* Drawer Bottom Actions */}
        <div className="drawer-bottom-actions">
          {isAuthenticated ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", marginBottom: "8px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 4px" }}>
                <span style={{ fontSize: "14px", fontWeight: 700 }}>{user?.full_name}</span>
                <span style={{ fontSize: "12px", background: "rgba(255, 107, 53, 0.12)", color: "#ff6b35", padding: "2px 8px", borderRadius: "12px", fontWeight: 700 }}>
                  {credits} Credits
                </span>
              </div>
              <AppLink
                href="/account"
                className="drawer-tool-link"
                style={{ width: "100%", justifyContent: "flex-start", fontWeight: 600 }}
                onClick={() => setMobileOpen(false)}
              >
                <LuUser size={16} />
                <span>Account & Billing</span>
              </AppLink>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="drawer-tool-link"
                style={{ width: "100%", justifyContent: "center", color: "#ef4444", fontWeight: 600 }}
              >
                <LuLogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", width: "100%", marginBottom: "8px" }}>
              <AppLink
                href="/login"
                className="drawer-tool-link"
                style={{ justifyContent: "center", fontWeight: 600 }}
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </AppLink>
              <AppLink
                href="/signup"
                className="drawer-cta-full"
                style={{ padding: "8px 12px", fontSize: "13px" }}
                onClick={() => setMobileOpen(false)}
              >
                <span>Sign Up</span>
              </AppLink>
            </div>
          )}

          <AppLink
            href="/seo/tools/keyword-research"
            className="drawer-tool-link"
            style={{
              background: "rgba(255, 107, 53, 0.1)",
              border: "1px solid rgba(255, 107, 53, 0.25)",
              color: "var(--color-primary)",
              fontWeight: 700,
              justifyContent: "space-between",
            }}
            onClick={() => setMobileOpen(false)}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <LuFlame size={15} />
              <span>Keyword Research Suite</span>
            </span>
            <span className="nav-pill-badge badge-hot">HOT</span>
          </AppLink>

          <AppLink
            href="/tools"
            className="drawer-cta-full"
            onClick={() => setMobileOpen(false)}
          >
            <span>Explore All 25+ Tools</span>
            <LuArrowRight size={15} />
          </AppLink>
        </div>
      </div>
    </>
  );
}
