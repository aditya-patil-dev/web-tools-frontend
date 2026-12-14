"use client";

import React, { useState } from "react";
import AppLink from "@/components/common/AppLink";
import {
  Search,
  Globe,
  ShieldCheck,
  TrendingUp,
  FileText,
  FolderKanban,
  Sparkles,
  Zap,
  Check,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Layers,
  BarChart3,
  Target,
  Compass,
  Lock,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
  Eye,
  Share2,
  Code2,
  Bot,
  FileCode,
} from "lucide-react";

export default function SeoLandingPage() {
  // State for Hero interactive studio mockup tab
  const [activeHeroTab, setActiveHeroTab] = useState<"keyword" | "audit" | "rank" | "content">("keyword");

  // State for Flagship suite deep-dive showcase
  const [activeFeatureTab, setActiveFeatureTab] = useState<"keyword" | "domain" | "audit" | "rank" | "content" | "projects">("keyword");

  // State for Pricing billing cycle
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");

  // State for FAQ accordion
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Smooth scroll helper for hero "tour" button
  const scrollToShowcase = () => {
    const el = document.getElementById("seo-showcase-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const faqItems = [
    {
      q: "What makes the FusionTools SEO Suite different from Semrush or Ahrefs?",
      a: "Unlike legacy enterprise tools that charge $139 to $249 every month with rigid credit limits, FusionTools delivers blazing-fast, modern SEO intelligence at a fraction of the cost. You get 100M+ keyword exploration, real-time search intent classification, technical site crawling, SERP position monitoring, AI content scoring, and 10+ free browser utilities without bloat or mandatory recurring lock-ins.",
    },
    {
      q: "Do I need a credit card to get started?",
      a: "No! You can start using FusionTools SEO completely free. Our starter plan allows you to run keyword searches, test live Google SERP snippets, audit HTTP security headers, and generate JSON-LD schema without entering any credit card or payment information.",
    },
    {
      q: "How accurate is the keyword search volume and difficulty (KD%) metric?",
      a: "Our keyword database aggregates hundreds of millions of search queries with real-time Google search trends, search intent categorization (Informational, Commercial, Navigational, Transactional), and backlink estimation models so you get dependable, high-fidelity difficulty metrics to prioritize low-hanging ranking opportunities.",
    },
    {
      q: "Can digital marketing agencies generate white-label PDF reports for clients?",
      a: "Yes! The Agency & Projects command center allows you to track multiple client domains, monitor keyword watchlists, run automated technical health audits, and export professional white-label reports that you can directly share with your stakeholders and clients.",
    },
    {
      q: "How does the AI Content Optimization tool work?",
      a: "Our Content Intelligence Studio audits your copy in real-time as you write. It calculates Flesch-Kincaid readability, recommended word counts, target keyword density, heading distribution (H1-H3), and provides a live checklist of semantic NLP/LSI entities based on the top-ranking Google competitors for your target query.",
    },
    {
      q: "Are the Free SEO Browser Utilities really 100% free forever?",
      a: "Yes! Our Google SERP simulator, OpenGraph social card debugger, HTTP security & cache header analyzer, robots.txt validator, and Schema.org JSON-LD generator run directly in your browser with zero paywalls or registration requirements.",
    },
  ];

  return (
    <div className="seo-landing-wrapper">
      {/* Ambient background glow */}
      <div className="seo-landing-bg-glow" aria-hidden="true" />

      {/* ────────────────────────────────────────────────────────────
          1. HERO SECTION
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-hero-section">
        <div className="seo-landing-container">
          {/* Glowing announcement pill */}
          <div className="seo-hero-badge">
            <span className="badge-pulse-indicator" />
            <span>Next-Gen SEO Cloud Intelligence</span>
            <span className="seo-hero-badge-tag">2026 Edition</span>
          </div>

          {/* Hero Headline */}
          <h1 className="seo-hero-title">
            Dominate Search Rankings with{" "}
            <span className="seo-gradient-text">All-in-One SEO Intelligence</span>
          </h1>

          {/* Subheadline */}
          <p className="seo-hero-description">
            Stop juggling 5 costly subscriptions. FusionTools combines 100M+ keyword intelligence,
            deep technical crawler audits, automated SERP tracking, and AI content optimization into a
            single lightning-fast workspace.
          </p>

          {/* Trust points */}
          <div className="seo-hero-trust-bullets">
            <span className="seo-trust-bullet-item">
              <Check size={16} className="seo-trust-bullet-icon" /> Free forever starter tier
            </span>
            <span className="seo-trust-bullet-item">
              <Check size={16} className="seo-trust-bullet-icon" /> 100M+ global search queries
            </span>
            <span className="seo-trust-bullet-item">
              <Check size={16} className="seo-trust-bullet-icon" /> 99.8% crawler accuracy
            </span>
            <span className="seo-trust-bullet-item">
              <Check size={16} className="seo-trust-bullet-icon" /> 10+ free browser utilities
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="seo-hero-actions">
            <AppLink href="/seo/dashboard" className="seo-btn-primary">
              <Sparkles size={18} />
              Launch SEO Workspace
              <ArrowRight size={18} />
            </AppLink>
            <button type="button" onClick={scrollToShowcase} className="seo-btn-secondary">
              <Eye size={18} />
              Explore Feature Tour
            </button>
          </div>

          {/* ── Interactive Studio Mockup Preview ── */}
          <div className="seo-mockup-wrapper">
            {/* Browser Chrome Header */}
            <div className="seo-mockup-chrome">
              <div className="seo-mockup-dots">
                <span className="seo-mockup-dot red" />
                <span className="seo-mockup-dot yellow" />
                <span className="seo-mockup-dot green" />
              </div>
              <div className="seo-mockup-address">
                <Lock size={12} color="#10b981" />
                <span>fusiontools.io/seo/cloud-intelligence</span>
              </div>
              <div className="seo-mockup-live-status">
                <span className="badge-pulse-indicator" style={{ width: 7, height: 7 }} />
                <span>Engine Active</span>
              </div>
            </div>

            {/* Interactive Mockup Tabs */}
            <div className="seo-mockup-tabs">
              <button
                type="button"
                onClick={() => setActiveHeroTab("keyword")}
                className={`seo-mockup-tab-btn ${activeHeroTab === "keyword" ? "active" : ""}`}
              >
                <Search size={15} />
                Keyword Intelligence
              </button>
              <button
                type="button"
                onClick={() => setActiveHeroTab("audit")}
                className={`seo-mockup-tab-btn ${activeHeroTab === "audit" ? "active" : ""}`}
              >
                <ShieldCheck size={15} />
                Technical Site Audit
              </button>
              <button
                type="button"
                onClick={() => setActiveHeroTab("rank")}
                className={`seo-mockup-tab-btn ${activeHeroTab === "rank" ? "active" : ""}`}
              >
                <TrendingUp size={15} />
                SERP Rank Radar
              </button>
              <button
                type="button"
                onClick={() => setActiveHeroTab("content")}
                className={`seo-mockup-tab-btn ${activeHeroTab === "content" ? "active" : ""}`}
              >
                <FileText size={15} />
                AI Content Studio
              </button>
            </div>

            {/* Interactive Mockup Content Area */}
            <div className="seo-mockup-body">
              {/* TAB 1: KEYWORD INTELLIGENCE */}
              {activeHeroTab === "keyword" && (
                <div>
                  <div className="seo-metrics-row">
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Target Query</div>
                      <div className="seo-metric-val" style={{ fontSize: 18 }}>
                        &ldquo;ai writing tools&rdquo;
                      </div>
                      <div className="seo-metric-sub positive">Global Search Index</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Search Volume</div>
                      <div className="seo-metric-val">74,000</div>
                      <div className="seo-metric-sub positive">+18.4% YoY Trend</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Difficulty (KD%)</div>
                      <div className="seo-metric-val" style={{ color: "#d97706" }}>
                        48%
                      </div>
                      <div className="seo-metric-sub warning">Moderate • ~14 Backlinks</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">CPC &amp; Intent</div>
                      <div className="seo-metric-val">$4.20</div>
                      <div className="seo-metric-sub">
                        <span className="seo-intent-pill commercial">Commercial</span>
                      </div>
                    </div>
                  </div>

                  <div className="seo-mockup-table-wrap">
                    <table className="seo-mockup-table">
                      <thead>
                        <tr>
                          <th>Related Query</th>
                          <th>Intent</th>
                          <th>Volume</th>
                          <th>KD%</th>
                          <th>CPC</th>
                          <th>SERP Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>best ai writing tools for bloggers</strong></td>
                          <td><span className="seo-intent-pill informational">Informational</span></td>
                          <td>14,200</td>
                          <td>
                            <div className="seo-difficulty-meter">
                              <span>32%</span>
                              <div className="seo-difficulty-bar">
                                <div className="seo-difficulty-fill green" style={{ width: "32%" }} />
                              </div>
                            </div>
                          </td>
                          <td>$3.85</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>High Opportunity</span></td>
                        </tr>
                        <tr>
                          <td><strong>free ai writing generator</strong></td>
                          <td><span className="seo-intent-pill transactional">Transactional</span></td>
                          <td>27,500</td>
                          <td>
                            <div className="seo-difficulty-meter">
                              <span>38%</span>
                              <div className="seo-difficulty-bar">
                                <div className="seo-difficulty-fill green" style={{ width: "38%" }} />
                              </div>
                            </div>
                          </td>
                          <td>$2.10</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>Fast Rank Potential</span></td>
                        </tr>
                        <tr>
                          <td><strong>ai writing software comparison 2026</strong></td>
                          <td><span className="seo-intent-pill commercial">Commercial</span></td>
                          <td>8,900</td>
                          <td>
                            <div className="seo-difficulty-meter">
                              <span>29%</span>
                              <div className="seo-difficulty-bar">
                                <div className="seo-difficulty-fill green" style={{ width: "29%" }} />
                              </div>
                            </div>
                          </td>
                          <td>$5.40</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>Top Affiliate Value</span></td>
                        </tr>
                        <tr>
                          <td><strong>enterprise ai content platform</strong></td>
                          <td><span className="seo-intent-pill transactional">Transactional</span></td>
                          <td>4,100</td>
                          <td>
                            <div className="seo-difficulty-meter">
                              <span>54%</span>
                              <div className="seo-difficulty-bar">
                                <div className="seo-difficulty-fill yellow" style={{ width: "54%" }} />
                              </div>
                            </div>
                          </td>
                          <td>$9.20</td>
                          <td><span style={{ color: "#f59e0b", fontWeight: 700 }}>High B2B Revenue</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: TECHNICAL SITE AUDIT */}
              {activeHeroTab === "audit" && (
                <div>
                  <div className="seo-metrics-row">
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Site Health Score</div>
                      <div className="seo-metric-val" style={{ color: "#10b981" }}>
                        96 / 100
                      </div>
                      <div className="seo-metric-sub positive">Grade A • Excellent Health</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Crawled URLs</div>
                      <div className="seo-metric-val">1,428</div>
                      <div className="seo-metric-sub neutral">0 Broken Links (404)</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Core Web Vitals</div>
                      <div className="seo-metric-val" style={{ fontSize: 19 }}>
                        LCP 1.1s
                      </div>
                      <div className="seo-metric-sub positive">CLS 0.01 • INP 42ms</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Critical Issues</div>
                      <div className="seo-metric-val" style={{ color: "#10b981" }}>
                        0
                      </div>
                      <div className="seo-metric-sub warning">2 Minor Notices</div>
                    </div>
                  </div>

                  <div className="seo-mockup-table-wrap">
                    <table className="seo-mockup-table">
                      <thead>
                        <tr>
                          <th>Audit Checkpoint</th>
                          <th>Status</th>
                          <th>Detected Pages</th>
                          <th>Recommended Fix</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>HTTPS &amp; HSTS Security Headers</strong></td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>✓ Passed (A+)</span></td>
                          <td>1,428 / 1,428</td>
                          <td>SSL, HSTS &amp; CSP policies fully active</td>
                        </tr>
                        <tr>
                          <td><strong>Canonical Tags &amp; Index Directives</strong></td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>✓ Passed</span></td>
                          <td>1,428 / 1,428</td>
                          <td>No duplicate content or indexation conflicts</td>
                        </tr>
                        <tr>
                          <td><strong>Images Missing Descriptive Alt Text</strong></td>
                          <td><span style={{ color: "#f59e0b", fontWeight: 700 }}>⚠ Notice (3 Pages)</span></td>
                          <td>3 URLs</td>
                          <td>Add descriptive alt tags to enhance image SEO</td>
                        </tr>
                        <tr>
                          <td><strong>Meta Description Length &gt; 160 Characters</strong></td>
                          <td><span style={{ color: "#f59e0b", fontWeight: 700 }}>⚠ Notice (2 Pages)</span></td>
                          <td>2 URLs</td>
                          <td>Shorten descriptions to prevent Google SERP clipping</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: SERP RANK RADAR */}
              {activeHeroTab === "rank" && (
                <div>
                  <div className="seo-metrics-row">
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Tracked Keywords</div>
                      <div className="seo-metric-val">250</div>
                      <div className="seo-metric-sub positive">Daily Google US / UK / Global</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Top 3 Positions</div>
                      <div className="seo-metric-val" style={{ color: "#10b981" }}>
                        42 Queries
                      </div>
                      <div className="seo-metric-sub positive">+8 this past week</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Average Position</div>
                      <div className="seo-metric-val">#4.2</div>
                      <div className="seo-metric-sub positive">▲ 2.8 ranks up</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Featured Snippets</div>
                      <div className="seo-metric-val" style={{ color: "#ff6b35" }}>
                        14
                      </div>
                      <div className="seo-metric-sub neutral">Capturing Position #0</div>
                    </div>
                  </div>

                  <div className="seo-mockup-table-wrap">
                    <table className="seo-mockup-table">
                      <thead>
                        <tr>
                          <th>Tracked Keyword</th>
                          <th>Current Rank</th>
                          <th>7-Day Delta</th>
                          <th>SERP Features</th>
                          <th>Competitor Overlap</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>enterprise automation tools</strong></td>
                          <td><span style={{ fontWeight: 800, color: "#10b981", fontSize: 15 }}>#1</span></td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>▲ +3</span></td>
                          <td><span className="seo-intent-pill transactional">★ Featured Snippet</span></td>
                          <td>Ahead of Competitor A &amp; B</td>
                        </tr>
                        <tr>
                          <td><strong>technical seo crawler cloud</strong></td>
                          <td><span style={{ fontWeight: 800, color: "#10b981", fontSize: 15 }}>#2</span></td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>▲ +5</span></td>
                          <td><span className="seo-intent-pill informational">People Also Ask</span></td>
                          <td>Outranked Ahrefs Blog</td>
                        </tr>
                        <tr>
                          <td><strong>free schema json ld generator</strong></td>
                          <td><span style={{ fontWeight: 800, color: "#10b981", fontSize: 15 }}>#1</span></td>
                          <td><span style={{ color: "#64748b", fontWeight: 700 }}>● Locked</span></td>
                          <td><span className="seo-intent-pill commercial">Rich Sitelinks</span></td>
                          <td>Dominating organic search</td>
                        </tr>
                        <tr>
                          <td><strong>ai content readability score</strong></td>
                          <td><span style={{ fontWeight: 800, color: "#2563eb", fontSize: 15 }}>#4</span></td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>▲ +7</span></td>
                          <td><span className="seo-intent-pill informational">Knowledge Panel</span></td>
                          <td>Climbing toward Top 3</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: AI CONTENT STUDIO */}
              {activeHeroTab === "content" && (
                <div>
                  <div className="seo-metrics-row">
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Content SEO Score</div>
                      <div className="seo-metric-val" style={{ color: "#10b981" }}>
                        89 / 100
                      </div>
                      <div className="seo-metric-sub positive">Top 5% of Competing Pages</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Word Count Target</div>
                      <div className="seo-metric-val">1,840</div>
                      <div className="seo-metric-sub positive">Goal: 1,600 - 2,100 words</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">Readability Level</div>
                      <div className="seo-metric-val" style={{ fontSize: 18 }}>
                        Grade 8.2
                      </div>
                      <div className="seo-metric-sub positive">Flesch 68.4 • Clear &amp; Engaging</div>
                    </div>
                    <div className="seo-metric-box">
                      <div className="seo-metric-label">LSI Entities Found</div>
                      <div className="seo-metric-val" style={{ color: "#10b981" }}>
                        18 / 20
                      </div>
                      <div className="seo-metric-sub positive">Topical Authority Covered</div>
                    </div>
                  </div>

                  <div className="seo-mockup-table-wrap">
                    <table className="seo-mockup-table">
                      <thead>
                        <tr>
                          <th>Semantic Entity / LSI Term</th>
                          <th>Target Frequency</th>
                          <th>Current Count</th>
                          <th>Optimization Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>Core Web Vitals</strong></td>
                          <td>3 - 5 times</td>
                          <td>4 times</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>✓ Optimal Density</span></td>
                        </tr>
                        <tr>
                          <td><strong>Crawl Budget Optimization</strong></td>
                          <td>2 - 4 times</td>
                          <td>3 times</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>✓ Optimal Density</span></td>
                        </tr>
                        <tr>
                          <td><strong>Canonicalization Directives</strong></td>
                          <td>2 - 3 times</td>
                          <td>2 times</td>
                          <td><span style={{ color: "#10b981", fontWeight: 700 }}>✓ Optimal Density</span></td>
                        </tr>
                        <tr>
                          <td><strong>Schema JSON-LD Structured Data</strong></td>
                          <td>2 - 4 times</td>
                          <td>1 time</td>
                          <td><span style={{ color: "#f59e0b", fontWeight: 700 }}>⚠ Add 1-2 more mentions</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Stats / Ticker ── */}
          <div className="seo-stats-ticker">
            <div className="seo-stat-item">
              <span className="seo-stat-number">100M+</span>
              <span className="seo-stat-label">Global Keywords &amp; Intent Indexed</span>
            </div>
            <div className="seo-stat-item">
              <span className="seo-stat-number">45,000+</span>
              <span className="seo-stat-label">Active Marketers &amp; Growth Teams</span>
            </div>
            <div className="seo-stat-item">
              <span className="seo-stat-number">1.8M+</span>
              <span className="seo-stat-label">Web Pages Crawled &amp; Audited</span>
            </div>
            <div className="seo-stat-item">
              <span className="seo-stat-number">4.9 / 5</span>
              <span className="seo-stat-label">Rated Across 5,000+ Customer Reviews</span>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          2. THE 4 CORE ARCHITECTURAL PILLARS
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section">
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">The 4 Growth Pillars</div>
            <h2 className="seo-section-title">
              Everything You Need to Outrank Your Competition
            </h2>
            <p className="seo-section-subtitle">
              Built from the ground up to replace fragmented single-purpose tools with one
              synchronized search optimization architecture.
            </p>
          </div>

          <div className="seo-pillars-grid">
            {/* Pillar 1 */}
            <div className="seo-pillar-card">
              <div className="seo-pillar-card-top">
                <div className="seo-pillar-icon-box" style={{ background: "linear-gradient(135deg, #ff6b35, #ff3d81)" }}>
                  <Search size={24} />
                </div>
                <span className="seo-pillar-badge">Discovery</span>
              </div>
              <h3 className="seo-pillar-title">Keyword &amp; Intent Mastery</h3>
              <p className="seo-pillar-desc">
                Uncover untapped long-tail queries, real-time search volume, intent clusters, and
                realistic KD% difficulty ratings.
              </p>
              <ul className="seo-pillar-bullets">
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Search intent classification
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Question queries (Who, What, How)
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> CPC &amp; commercial value scoring
                </li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="seo-pillar-card">
              <div className="seo-pillar-card-top">
                <div className="seo-pillar-icon-box" style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
                  <ShieldCheck size={24} />
                </div>
                <span className="seo-pillar-badge">Technical</span>
              </div>
              <h3 className="seo-pillar-title">Deep Site Audit Crawler</h3>
              <p className="seo-pillar-desc">
                Crawl like Googlebot to detect 404 broken links, redirect loops, missing canonicals,
                and Core Web Vitals speed bottlenecks.
              </p>
              <ul className="seo-pillar-bullets">
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> 0-100 Site Health Grade
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Core Web Vitals (LCP, CLS, INP)
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Broken link &amp; redirect detector
                </li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="seo-pillar-card">
              <div className="seo-pillar-card-top">
                <div className="seo-pillar-icon-box" style={{ background: "linear-gradient(135deg, #3b82f6, #1d4ed8)" }}>
                  <TrendingUp size={24} />
                </div>
                <span className="seo-pillar-badge">Tracking</span>
              </div>
              <h3 className="seo-pillar-title">SERP &amp; Rank Radar</h3>
              <p className="seo-pillar-desc">
                Track daily Google rank positions with surgical accuracy across desktop and mobile,
                featuring rich snippet monitoring.
              </p>
              <ul className="seo-pillar-bullets">
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Daily position deltas &amp; trends
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Featured Snippets &amp; PAA capture
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Competitor rank comparisons
                </li>
              </ul>
            </div>

            {/* Pillar 4 */}
            <div className="seo-pillar-card">
              <div className="seo-pillar-card-top">
                <div className="seo-pillar-icon-box" style={{ background: "linear-gradient(135deg, #8b5cf6, #6d28d9)" }}>
                  <FileText size={24} />
                </div>
                <span className="seo-pillar-badge">Optimization</span>
              </div>
              <h3 className="seo-pillar-title">AI Content &amp; Agency Hub</h3>
              <p className="seo-pillar-desc">
                Optimize articles with real-time semantic entity checklists, readability scores, and
                white-label client PDF reports.
              </p>
              <ul className="seo-pillar-bullets">
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> Real-time SEO content score
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> LSI entity semantic coverage
                </li>
                <li className="seo-pillar-bullet-item">
                  <Check size={14} color="#10b981" /> White-label PDF audit reports
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          3. INTERACTIVE DEEP DIVE SUITE SHOWCASE
          ──────────────────────────────────────────────────────────── */}
      <section id="seo-showcase-section" className="seo-section" style={{ background: "var(--bg-secondary, #f8fafc)" }}>
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Platform Suite Deep Dive</div>
            <h2 className="seo-section-title">
              Explore the FusionTools SEO Suite
            </h2>
            <p className="seo-section-subtitle">
              Select any capability below to see the exact workflow, features, and interface built
              to accelerate your organic growth.
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="seo-showcase-tabs-nav">
            <button
              type="button"
              onClick={() => setActiveFeatureTab("keyword")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "keyword" ? "active" : ""}`}
            >
              <Search size={16} /> Keyword Intelligence
            </button>
            <button
              type="button"
              onClick={() => setActiveFeatureTab("domain")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "domain" ? "active" : ""}`}
            >
              <Globe size={16} /> Domain Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveFeatureTab("audit")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "audit" ? "active" : ""}`}
            >
              <ShieldCheck size={16} /> Technical Site Audit
            </button>
            <button
              type="button"
              onClick={() => setActiveFeatureTab("rank")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "rank" ? "active" : ""}`}
            >
              <TrendingUp size={16} /> Rank Tracker
            </button>
            <button
              type="button"
              onClick={() => setActiveFeatureTab("content")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "content" ? "active" : ""}`}
            >
              <FileText size={16} /> Content Intelligence
            </button>
            <button
              type="button"
              onClick={() => setActiveFeatureTab("projects")}
              className={`seo-showcase-nav-btn ${activeFeatureTab === "projects" ? "active" : ""}`}
            >
              <FolderKanban size={16} /> SEO Projects
            </button>
          </div>

          {/* Showcase Interactive Card */}
          <div className="seo-showcase-card">
            {/* FEATURE 1: KEYWORD INTELLIGENCE */}
            {activeFeatureTab === "keyword" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">Flagship Cloud Engine</span>
                  <h3 className="seo-showcase-heading">
                    Keyword Intelligence &amp; Search Intent Analyzer
                  </h3>
                  <p className="seo-showcase-description">
                    Discover high-volume, low-difficulty keywords your competitors missed. Decode
                    exact search intent (Informational vs. Commercial) so you write content that
                    ranks and converts.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>100M+ Keyword Database:</strong> Access real-time monthly volume, CPC values, and competition metrics.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Automated Search Intent AI:</strong> Classify queries automatically into Informational, Commercial, Navigational, or Transactional.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Question Queries &amp; Long-Tail Clusters:</strong> Uncover high-converting &ldquo;how-to&rdquo;, &ldquo;best&rdquo;, and comparison searches.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>1-Click CSV Export:</strong> Export thousands of keywords with full metric attributes directly into your spreadsheet workflow.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/tools/keyword-research" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Try Keyword Research Tool <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Live Keyword Query</span>
                      <span className="seo-intent-pill commercial">Commercial Intent</span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", marginBottom: 12 }}>
                      &ldquo;best enterprise crm software&rdquo;
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Search Volume</div>
                        <div style={{ fontSize: 18, fontWeight: 800 }}>33,100 /mo</div>
                      </div>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Keyword Difficulty</div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: "#d97706" }}>42% (Medium)</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase" }}>
                      High-Opportunity Long Tail Questions
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ padding: "8px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                        <span>what is the best enterprise crm for b2b?</span>
                        <strong style={{ color: "#10b981" }}>4.8K vol • KD 24</strong>
                      </div>
                      <div style={{ padding: "8px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                        <span>crm enterprise pricing comparison</span>
                        <strong style={{ color: "#10b981" }}>2.9K vol • KD 29</strong>
                      </div>
                      <div style={{ padding: "8px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                        <span>how to choose an enterprise crm platform</span>
                        <strong style={{ color: "#10b981" }}>1.7K vol • KD 19</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FEATURE 2: DOMAIN OVERVIEW */}
            {activeFeatureTab === "domain" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">Domain Intelligence</span>
                  <h3 className="seo-showcase-heading">
                    Domain Overview &amp; Competitor Intelligence
                  </h3>
                  <p className="seo-showcase-description">
                    Reverse-engineer any domain&apos;s organic search footprint. Uncover authority scores,
                    top traffic-driving pages, backlink ratios, and head-to-head competitor keyword
                    overlaps.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Domain Authority Score:</strong> Comprehensive assessment of domain strength, link profile health, and ranking power.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Organic Traffic Estimation:</strong> Historical and real-time organic visitor projections across key geolocations.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Top Landing Pages Breakdown:</strong> See which exact URLs generate the majority of a competitor&apos;s organic search traffic.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Backlink Quality Analysis:</strong> Follow vs. NoFollow ratios, referring domain distribution, and anchor text spread.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/tools/domain-overview" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Explore Domain Intelligence <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Target Domain</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981" }}>● Analyzed</span>
                    </div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", marginBottom: 14 }}>
                      competitor-domain.com
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Domain Authority</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#ff6b35" }}>78 / 100</div>
                      </div>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Organic Traffic</div>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>485K /mo</div>
                      </div>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8, textAlign: "center" }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Referring Domains</div>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>3,420</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase" }}>
                      Top Organic Traffic Drivers
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ padding: "8px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                        <span>/features/team-collaboration</span>
                        <strong>124K visits (25.5%)</strong>
                      </div>
                      <div style={{ padding: "8px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 13, display: "flex", justifyContent: "space-between" }}>
                        <span>/blog/productivity-guide</span>
                        <strong>78K visits (16.1%)</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FEATURE 3: TECHNICAL SITE AUDIT */}
            {activeFeatureTab === "audit" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">Technical Diagnostics</span>
                  <h3 className="seo-showcase-heading">
                    Technical SEO &amp; Cloud Website Audit
                  </h3>
                  <p className="seo-showcase-description">
                    Never lose rankings to silent technical errors. Our deep cloud crawler audits
                    every page on your domain to uncover broken links, redirect chains, Core Web
                    Vitals slowdowns, and indexing directives.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>High-Speed Cloud Crawler:</strong> Crawls hundreds of pages in seconds, analyzing status codes, canonicals, and robots.txt.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Core Web Vitals Assessment:</strong> Pinpoint Largest Contentful Paint (LCP), Cumulative Layout Shift (CLS), and Interaction to Next Paint (INP).</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>404 Broken Link &amp; Loop Scanner:</strong> Automatically identify broken internal and external URLs before Googlebot penalizes your crawl budget.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Actionable Priority Fixes:</strong> Step-by-step developer instructions to solve detected warnings immediately.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/tools/site-audit" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Run Instant Site Audit <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Crawl Health Report</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981", background: "rgba(16,185,129,0.1)", padding: "3px 8px", borderRadius: 6 }}>
                        Grade A
                      </span>
                    </div>
                    <div style={{ textAlign: "center", padding: "16px 0" }}>
                      <div style={{ fontSize: 48, fontWeight: 900, color: "#10b981", lineHeight: 1 }}>96%</div>
                      <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Site Health Score</div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Core Web Vitals</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>100% Passed</div>
                      </div>
                      <div style={{ padding: 10, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ fontSize: 11, color: "#64748b" }}>Broken 404s</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>0 Detected</div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FEATURE 4: RANK TRACKER */}
            {activeFeatureTab === "rank" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">SERP Radar</span>
                  <h3 className="seo-showcase-heading">
                    Rank Tracking &amp; SERP Intelligence
                  </h3>
                  <p className="seo-showcase-description">
                    Monitor Google rankings with daily automated updates. Watch your positions rise,
                    receive instant alerts when featured snippets are won or lost, and benchmark your
                    SERP share-of-voice against top rivals.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Daily Rank Position Tracking:</strong> Accurate desktop and mobile Google rankings across specific cities, states, and countries.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>SERP Rich Snippet Radar:</strong> Track Featured Snippets (Position #0), People Also Ask, Local 3-Packs, and Video Carousels.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Daily Movement Deltas:</strong> Visual indicator of ranks won (+), dropped (-), or maintained over custom timeframes.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Keyword Tagging &amp; Segmentation:</strong> Organize keywords by product line, client, priority, or search intent.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/tools/rank-tracker" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Track Google Rankings <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Rank Movements</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981" }}>Daily SERP Refresh</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ padding: 12, background: "var(--bg-secondary)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>cloud site audit tool</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>Google US • Desktop</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: "#10b981" }}>#1 Rank</span>
                          <div style={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>▲ +4 delta</div>
                        </div>
                      </div>
                      <div style={{ padding: 12, background: "var(--bg-secondary)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>free keyword search volume</div>
                          <div style={{ fontSize: 11, color: "#64748b" }}>Google Global • Mobile</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: "#10b981" }}>#3 Rank</span>
                          <div style={{ fontSize: 11, color: "#10b981", fontWeight: 700 }}>▲ +6 delta</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FEATURE 5: CONTENT EDITOR */}
            {activeFeatureTab === "content" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">AI Content Intelligence</span>
                  <h3 className="seo-showcase-heading">
                    Content Intelligence &amp; Real-Time Optimization
                  </h3>
                  <p className="seo-showcase-description">
                    Write articles search engines want to rank. Our real-time content editor scores
                    your draft against the top 10 Google results, ensuring optimal target keyword
                    density, Flesch readability, and semantic NLP entity coverage.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Live 0-100 SEO Content Score:</strong> Watch your score increase in real-time as you write and optimize paragraphs.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Semantic LSI Entity Checklist:</strong> Suggested entities and phrases extracted from the current top-ranking pages.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Flesch-Kincaid Readability:</strong> Ensure your writing is easy to read, engaging, and clear for both users and algorithms.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Heading &amp; Word Count Guidance:</strong> Recommended H1-H3 structure and target length to match search intent.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/tools/content-editor" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Open Content Editor <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Live Draft Score</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#10b981" }}>Top 10 Benchmark</span>
                    </div>
                    <div style={{ textAlign: "center", padding: "12px 0" }}>
                      <div style={{ fontSize: 44, fontWeight: 900, color: "#10b981" }}>89 / 100</div>
                      <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Content Optimization Score</div>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase" }}>
                      Semantic Entity Checklist
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ padding: "6px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 12.5, display: "flex", justifyContent: "space-between" }}>
                        <span>Core Web Vitals</span>
                        <strong style={{ color: "#10b981" }}>✓ 4 / 4 optimal</strong>
                      </div>
                      <div style={{ padding: "6px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 12.5, display: "flex", justifyContent: "space-between" }}>
                        <span>Crawl Budget Efficiency</span>
                        <strong style={{ color: "#10b981" }}>✓ 3 / 3 optimal</strong>
                      </div>
                      <div style={{ padding: "6px 10px", background: "var(--bg-secondary)", borderRadius: 6, fontSize: 12.5, display: "flex", justifyContent: "space-between" }}>
                        <span>Search Intent Mapping</span>
                        <strong style={{ color: "#10b981" }}>✓ 2 / 2 optimal</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FEATURE 6: SEO PROJECTS */}
            {activeFeatureTab === "projects" && (
              <>
                <div className="seo-showcase-left">
                  <span className="seo-showcase-pill">Agency Command Center</span>
                  <h3 className="seo-showcase-heading">
                    SEO Projects &amp; Multi-Domain Command Center
                  </h3>
                  <p className="seo-showcase-description">
                    Manage all your client websites and domains from one centralized command center.
                    Configure recurring crawl schedules, track persistent keyword watchlists, and
                    generate white-label PDF audit reports with your agency branding.
                  </p>
                  <ul className="seo-showcase-feature-list">
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Multi-Website Workspaces:</strong> Organize multiple clients or domains with individual keyword pools and audits.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>White-Label PDF Reports:</strong> Export client-ready technical audits and rank progress reports branded with your agency logo.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Scheduled Automated Crawls:</strong> Run weekly or monthly health checks automatically with issue alerts.</span>
                    </li>
                    <li className="seo-showcase-feature-item">
                      <CheckCircle2 size={18} />
                      <span><strong>Team &amp; Client Access:</strong> Share read-only dashboards with clients for transparent progress reporting.</span>
                    </li>
                  </ul>
                  <AppLink href="/seo/projects" className="seo-btn-primary" style={{ alignSelf: "flex-start" }}>
                    Open Projects Workspace <ArrowRight size={16} />
                  </AppLink>
                </div>

                <div className="seo-showcase-right">
                  <div className="seo-interactive-panel">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>Active Client Portfolios</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#ff6b35" }}>White-Label Ready</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ padding: 12, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong>Apex Marketing Group</strong>
                          <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>98% Health</span>
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                          124 Tracked Keywords • 12 in Top 3 • Automated Weekly Digest
                        </div>
                      </div>
                      <div style={{ padding: 12, background: "var(--bg-secondary)", borderRadius: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong>Nordic SaaS Studio</strong>
                          <span style={{ fontSize: 12, color: "#10b981", fontWeight: 700 }}>94% Health</span>
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                          85 Tracked Keywords • 24 in Top 10 • PDF Report Ready
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          4. FREE INSTANT BROWSER UTILITIES MATRIX
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section">
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Included Free Forever</div>
            <h2 className="seo-section-title">
              Instant Browser SEO Utilities
            </h2>
            <p className="seo-section-subtitle">
              Enjoy 10+ lightning-fast browser-side diagnostics and generators with 100% client-side
              speed and zero paywalls.
            </p>
          </div>

          <div className="seo-utilities-grid">
            {/* Tool 1: Google SERP Simulator */}
            <AppLink href="/tools/seo-tools/google-serp-snippet-simulator" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <Search size={22} />
                </div>
                <span className="seo-utility-badge">Popular Free</span>
              </div>
              <h3 className="seo-utility-title">Google SERP Simulator</h3>
              <p className="seo-utility-desc">
                Simulate desktop and mobile Google Search snippets in real-time with pixel width
                checks, bold keyword highlights, and rich rating stars.
              </p>
              <div className="seo-utility-footer">
                <span>Launch Simulator</span> <ArrowRight size={14} />
              </div>
            </AppLink>

            {/* Tool 2: Social Media Share Card Simulator */}
            <AppLink href="/tools/seo-tools/social-media-share-card-simulator" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <Share2 size={22} />
                </div>
                <span className="seo-utility-badge">Free Utility</span>
              </div>
              <h3 className="seo-utility-title">Social Share Card Simulator</h3>
              <p className="seo-utility-desc">
                Preview and debug how your URLs appear when shared across Twitter/X, Facebook,
                LinkedIn, Discord, and Slack with OpenGraph tags.
              </p>
              <div className="seo-utility-footer">
                <span>Test Social Cards</span> <ArrowRight size={14} />
              </div>
            </AppLink>

            {/* Tool 3: Security & Cache Headers Analyzer */}
            <AppLink href="/tools/seo-tools/http-security-cache-headers-analyzer" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <ShieldCheck size={22} />
                </div>
                <span className="seo-utility-badge">Security</span>
              </div>
              <h3 className="seo-utility-title">Security &amp; Cache Headers Analyzer</h3>
              <p className="seo-utility-desc">
                Audit any domain&apos;s HTTP security score (A+ to F), HSTS, CSP, X-Frame-Options, and
                cache policies with instant remediation recommendations.
              </p>
              <div className="seo-utility-footer">
                <span>Analyze Headers</span> <ArrowRight size={14} />
              </div>
            </AppLink>

            {/* Tool 4: Schema.org JSON-LD Generator */}
            <AppLink href="/tools/seo-tools/schema-org-structured-data-generator" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <Code2 size={22} />
                </div>
                <span className="seo-utility-badge">Markup</span>
              </div>
              <h3 className="seo-utility-title">Schema.org JSON-LD Generator</h3>
              <p className="seo-utility-desc">
                Generate valid Google-compliant structured data markup for Articles, FAQs, Local
                Businesses, How-To guides, and Products in 1 click.
              </p>
              <div className="seo-utility-footer">
                <span>Generate Schema</span> <ArrowRight size={14} />
              </div>
            </AppLink>

            {/* Tool 5: Keyword Density & N-Gram Analyzer */}
            <AppLink href="/tools/seo-tools/keyword-density-n-gram-analyzer" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <SlidersHorizontal size={22} />
                </div>
                <span className="seo-utility-badge">Content</span>
              </div>
              <h3 className="seo-utility-title">Keyword Density &amp; N-Gram Analyzer</h3>
              <p className="seo-utility-desc">
                Analyze 1-gram to 4-gram keyword frequency and density percentages across your text
                to avoid over-optimization and keyword stuffing penalties.
              </p>
              <div className="seo-utility-footer">
                <span>Analyze Density</span> <ArrowRight size={14} />
              </div>
            </AppLink>

            {/* Tool 6: Robots.txt & Sitemap Tools */}
            <AppLink href="/tools/seo-tools/robots-txt-generator" className="seo-utility-card">
              <div className="seo-utility-header">
                <div className="seo-utility-icon">
                  <Bot size={22} />
                </div>
                <span className="seo-utility-badge">Crawler</span>
              </div>
              <h3 className="seo-utility-title">Robots.txt Directive Builder</h3>
              <p className="seo-utility-desc">
                Create clean crawler directives for Googlebot, Bingbot, and AI scrapers to preserve
                crawl budget and control indexing permissions.
              </p>
              <div className="seo-utility-footer">
                <span>Build Robots.txt</span> <ArrowRight size={14} />
              </div>
            </AppLink>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          5. HEAD-TO-HEAD COMPARISON MATRIX (vs SEMRUSH / AHREFS)
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section" style={{ background: "var(--bg-secondary, #f8fafc)" }}>
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Why Teams Switch</div>
            <h2 className="seo-section-title">
              Why SEO Pros Choose FusionTools
            </h2>
            <p className="seo-section-subtitle">
              See how FusionTools delivers the same core search intelligence as legacy suites
              without charging you enterprise ransom prices.
            </p>
          </div>

          <div className="seo-comparison-card">
            <div className="seo-comparison-table-wrap">
              <table className="seo-comparison-table">
                <thead>
                  <tr>
                    <th>Capability &amp; Feature</th>
                    <th className="col-highlight">✨ FusionTools SEO</th>
                    <th>Legacy Enterprise Suites (Semrush / Ahrefs)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Starting Monthly Price</strong></td>
                    <td className="col-highlight" style={{ color: "#10b981" }}>
                      $0 Free Forever (Pro from $15/mo)
                    </td>
                    <td style={{ color: "#ef4444" }}>$139.99 to $249.99 / month</td>
                  </tr>
                  <tr>
                    <td><strong>Platform Interface Speed</strong></td>
                    <td className="col-highlight">Sub-second Next.js React 19 Client Speed</td>
                    <td>Heavy, sluggish dashboards with constant loading spinners</td>
                  </tr>
                  <tr>
                    <td><strong>Search Intent Classification</strong></td>
                    <td className="col-highlight">Built-in Intent AI (Informational, Commercial, etc.)</td>
                    <td>Often requires expensive top-tier plan upgrades</td>
                  </tr>
                  <tr>
                    <td><strong>AI Content Intelligence Studio</strong></td>
                    <td className="col-highlight">Included in platform with real-time LSI scoring</td>
                    <td>Separate add-on tool requiring extra $49 - $99/mo</td>
                  </tr>
                  <tr>
                    <td><strong>Free Instant Browser Utilities</strong></td>
                    <td className="col-highlight">10+ browser tools with zero signup or paywalls</td>
                    <td>Paywalled or strictly limited behind account walls</td>
                  </tr>
                  <tr>
                    <td><strong>Client White-Label PDF Reports</strong></td>
                    <td className="col-highlight">Custom agency branded reports included</td>
                    <td>Restricted to high-cost Agency tiers ($499+/mo)</td>
                  </tr>
                  <tr>
                    <td><strong>Privacy &amp; Client-Side Computing</strong></td>
                    <td className="col-highlight">Zero tracking bloat &amp; fast client-side checks</td>
                    <td>Third-party telemetry &amp; cookie heavy session recording</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          6. BUILT FOR EVERY GROWTH ROLE
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section">
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Target Personas</div>
            <h2 className="seo-section-title">
              Built for Every Growth Role
            </h2>
            <p className="seo-section-subtitle">
              Whether you are an independent creator or a high-volume marketing agency, FusionTools
              adapts directly to your workflow.
            </p>
          </div>

          <div className="seo-roles-grid">
            <div className="seo-role-card">
              <div className="seo-role-icon">🏢</div>
              <h3 className="seo-role-title">Digital Marketing Agencies</h3>
              <p className="seo-role-desc">
                Manage multiple client websites, monitor rank watchlists, and deliver white-label
                PDF audit reports with your company branding.
              </p>
            </div>
            <div className="seo-role-card">
              <div className="seo-role-icon">✍️</div>
              <h3 className="seo-role-title">Content Marketers &amp; Bloggers</h3>
              <p className="seo-role-desc">
                Identify high-intent long-tail keywords, optimize drafts in the real-time AI editor,
                and outrank established competitors on Google.
              </p>
            </div>
            <div className="seo-role-card">
              <div className="seo-role-icon">🚀</div>
              <h3 className="seo-role-title">Founders &amp; Indie Hackers</h3>
              <p className="seo-role-desc">
                Track your site&apos;s Google search visibility and technical health without locking
                yourself into a $2,000/year enterprise software bill.
              </p>
            </div>
            <div className="seo-role-card">
              <div className="seo-role-icon">💻</div>
              <h3 className="seo-role-title">Developers &amp; Technical SEOs</h3>
              <p className="seo-role-desc">
                Audit Core Web Vitals, inspect HTTP headers, generate valid JSON-LD schema, and
                ensure clean indexation directives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          7. HOW IT WORKS (3-STEP FLYWHEEL)
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section" style={{ background: "var(--bg-secondary, #f8fafc)" }}>
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">The 3-Step Growth Flywheel</div>
            <h2 className="seo-section-title">
              How FusionTools Drives Organic Traffic
            </h2>
            <p className="seo-section-subtitle">
              A proven, repeatable workflow to turn search queries into loyal customers.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, maxWidth: 1040, margin: "0 auto" }}>
            <div style={{ padding: 28, background: "var(--bg-surface)", borderRadius: 16, border: "1px solid var(--border-color)" }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--color-primary)", marginBottom: 12 }}>01</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: "var(--text-primary)" }}>
                Uncover High-Intent Keywords
              </h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                Search our 100M+ database to discover high-volume queries with low competition KD%
                and clear commercial purchasing intent.
              </p>
            </div>

            <div style={{ padding: 28, background: "var(--bg-surface)", borderRadius: 16, border: "1px solid var(--border-color)" }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--color-primary)", marginBottom: 12 }}>02</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: "var(--text-primary)" }}>
                Audit Site &amp; Optimize Content
              </h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                Eliminate 404 crawl errors, improve Core Web Vitals, and craft content with live
                semantic entity scores matching top Google results.
              </p>
            </div>

            <div style={{ padding: 28, background: "var(--bg-surface)", borderRadius: 16, border: "1px solid var(--border-color)" }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: "var(--color-primary)", marginBottom: 12 }}>03</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: "var(--text-primary)" }}>
                Track SERP Ranks &amp; Scale
              </h3>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                Watch your rankings rise on desktop and mobile, win featured snippets, and generate
                branded PDF reports for stakeholders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          8. TRANSPARENT PLANS PREVIEW (MARKETING DISPLAY)
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section">
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Transparent Pricing</div>
            <h2 className="seo-section-title">
              Predictable Plans for Every Stage
            </h2>
            <p className="seo-section-subtitle">
              Start free forever. Upgrade only when your domain and client portfolio expands.
            </p>
          </div>

          {/* Billing Cycle Toggle */}
          <div style={{ textAlign: "center" }}>
            <div className="seo-pricing-cycle-toggle">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`seo-cycle-btn ${billingCycle === "monthly" ? "active" : ""}`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={`seo-cycle-btn ${billingCycle === "annual" ? "active" : ""}`}
              >
                Annual Billing <span className="seo-save-tag">Save 20%</span>
              </button>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="seo-pricing-grid">
            {/* Free Starter */}
            <div className="seo-pricing-card">
              <h3 className="seo-plan-title">Starter</h3>
              <p className="seo-plan-desc">Perfect for testing keywords and exploring browser SEO diagnostics.</p>
              <div className="seo-plan-price-wrap">
                <span className="seo-plan-currency">$</span>
                <span className="seo-plan-amount">0</span>
                <span className="seo-plan-period">/ forever free</span>
              </div>
              <ul className="seo-plan-features-list">
                <li className="seo-plan-feature-row"><Check size={16} /> 10 daily keyword searches</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 3 domain overview audits / day</li>
                <li className="seo-plan-feature-row"><Check size={16} /> Unlimited Google SERP Simulator</li>
                <li className="seo-plan-feature-row"><Check size={16} /> All free browser utilities</li>
                <li className="seo-plan-feature-row"><Check size={16} /> No credit card required</li>
              </ul>
              <AppLink href="/seo/tools/keyword-research" className="seo-btn-secondary" style={{ width: "100%" }}>
                Start Free Now
              </AppLink>
            </div>

            {/* Pro Marketer (Featured) */}
            <div className="seo-pricing-card featured">
              <span className="seo-pricing-badge-popular">Most Popular</span>
              <h3 className="seo-plan-title">Pro Marketer</h3>
              <p className="seo-plan-desc">For growth marketers, bloggers, and scaling digital businesses.</p>
              <div className="seo-plan-price-wrap">
                <span className="seo-plan-currency">$</span>
                <span className="seo-plan-amount">
                  {billingCycle === "annual" ? "15" : "19"}
                </span>
                <span className="seo-plan-period">/ month</span>
              </div>
              <ul className="seo-plan-features-list">
                <li className="seo-plan-feature-row"><Check size={16} /> Unlimited keyword research</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 250 daily tracked keywords</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 50,000 crawled pages / month</li>
                <li className="seo-plan-feature-row"><Check size={16} /> Real-time AI Content Scorer</li>
                <li className="seo-plan-feature-row"><Check size={16} /> Competitor domain tracking</li>
                <li className="seo-plan-feature-row"><Check size={16} /> CSV data exports</li>
              </ul>
              <AppLink href="/pricing" className="seo-btn-primary" style={{ width: "100%" }}>
                Upgrade to Pro <ArrowRight size={16} />
              </AppLink>
            </div>

            {/* Agency & Scale */}
            <div className="seo-pricing-card">
              <h3 className="seo-plan-title">Agency &amp; Scale</h3>
              <p className="seo-plan-desc">For digital marketing agencies and multi-client portfolios.</p>
              <div className="seo-plan-price-wrap">
                <span className="seo-plan-currency">$</span>
                <span className="seo-plan-amount">
                  {billingCycle === "annual" ? "39" : "49"}
                </span>
                <span className="seo-plan-period">/ month</span>
              </div>
              <ul className="seo-plan-features-list">
                <li className="seo-plan-feature-row"><Check size={16} /> Unlimited client projects</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 1,000+ daily tracked keywords</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 250,000 crawled pages / month</li>
                <li className="seo-plan-feature-row"><Check size={16} /> White-label PDF client reports</li>
                <li className="seo-plan-feature-row"><Check size={16} /> Priority cloud crawler queue</li>
                <li className="seo-plan-feature-row"><Check size={16} /> 5 team workspace seats</li>
              </ul>
              <AppLink href="/pricing" className="seo-btn-secondary" style={{ width: "100%" }}>
                Explore Agency Plan
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          9. FREQUENTLY ASKED QUESTIONS (FAQ ACCORDION)
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section" style={{ background: "var(--bg-secondary, #f8fafc)" }}>
        <div className="seo-landing-container">
          <div className="seo-section-header">
            <div className="seo-section-pill">Got Questions?</div>
            <h2 className="seo-section-title">
              Frequently Asked Questions
            </h2>
            <p className="seo-section-subtitle">
              Everything you need to know about the FusionTools SEO Suite, data accuracy, and tools.
            </p>
          </div>

          <div className="seo-faq-list">
            {faqItems.map((item, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div key={idx} className="seo-faq-item">
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    className="seo-faq-question-btn"
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className={`seo-faq-chevron ${isOpen ? "open" : ""}`} />
                  </button>
                  {isOpen && <div className="seo-faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────
          10. FINAL CONVERSION CTA BANNER
          ──────────────────────────────────────────────────────────── */}
      <section className="seo-section">
        <div className="seo-landing-container">
          <div className="seo-final-cta-card">
            <div className="seo-final-cta-glow" />
            <div className="seo-final-cta-content">
              <h2 className="seo-final-cta-title">
                Ready to Supercharge Your Organic Search Performance?
              </h2>
              <p className="seo-final-cta-subtitle">
                Join 45,000+ marketers and agencies who use FusionTools to discover ranking
                opportunities, fix technical site errors, and outrank competitors.
              </p>
              <div className="seo-final-cta-actions">
                <AppLink href="/seo/dashboard" className="seo-btn-primary">
                  <Sparkles size={18} />
                  Launch SEO Workspace
                  <ArrowRight size={18} />
                </AppLink>
                <AppLink
                  href="/tools/seo-tools/google-serp-snippet-simulator"
                  className="seo-btn-secondary"
                  style={{ background: "rgba(255,255,255,0.1)", color: "#ffffff", borderColor: "rgba(255,255,255,0.2)" }}
                >
                  <Search size={18} />
                  Browse Free Utilities
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
