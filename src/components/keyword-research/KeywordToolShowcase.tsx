// src/components/keyword-research/KeywordToolShowcase.tsx
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  Globe,
  Languages,
  Sparkles,
  ArrowRight,
  TrendingUp,
  BarChart3,
  HelpCircle,
  ShoppingBag,
  CreditCard,
  Compass,
  BookOpen,
  Layers,
  FolderTree,
  CheckCircle2,
  Lock,
  Zap,
  Gift,
  ShieldCheck,
} from "lucide-react";
import styles from "./KeywordToolShowcase.module.css";
import CustomDropdown, { DropdownOption } from "./CustomDropdown";
import CountryFlag from "./CountryFlag";
import { useAuth } from "@/context/AuthContext";

const COUNTRY_OPTIONS: DropdownOption[] = [
  {
    value: "us",
    label: "United States",
    badge: "US",
    icon: <CountryFlag code="us" width={18} height={13} />,
  },
  {
    value: "in",
    label: "India",
    badge: "IN",
    icon: <CountryFlag code="in" width={18} height={13} />,
  },
  {
    value: "gb",
    label: "United Kingdom",
    badge: "UK",
    icon: <CountryFlag code="gb" width={18} height={13} />,
  },
  {
    value: "ca",
    label: "Canada",
    badge: "CA",
    icon: <CountryFlag code="ca" width={18} height={13} />,
  },
  {
    value: "de",
    label: "Germany",
    badge: "DE",
    icon: <CountryFlag code="de" width={18} height={13} />,
  },
];

const LANGUAGE_OPTIONS: DropdownOption[] = [
  {
    value: "en",
    label: "English",
    badge: "EN",
    icon: <Languages size={15} color="#2563eb" />,
  },
  {
    value: "hi",
    label: "Hindi",
    subLabel: "हिन्दी",
    badge: "HI",
    icon: <Languages size={15} color="#ea580c" />,
  },
  {
    value: "es",
    label: "Spanish",
    subLabel: "Español",
    badge: "ES",
    icon: <Languages size={15} color="#d97706" />,
  },
];

const QUICK_SEEDS = [
  "digital marketing",
  "seo tools",
  "best vpn",
  "ai writing software",
  "ecommerce store",
];

const SAMPLE_KEYWORDS = [
  {
    keyword: "how to create a website",
    intent: "informational",
    volume: "18,100",
    difficulty: "28% Easy",
    cpc: "$1.40",
  },
  {
    keyword: "best website builder for small business",
    intent: "commercial",
    volume: "8,900",
    difficulty: "34% Possible",
    cpc: "$4.80",
  },
  {
    keyword: "buy domain name online",
    intent: "transactional",
    volume: "14,200",
    difficulty: "42% Medium",
    cpc: "$3.15",
  },
  {
    keyword: "wordpress login portal",
    intent: "navigational",
    volume: "33,000",
    difficulty: "18% Easy",
    cpc: "$0.85",
  },
  {
    keyword: "how much does website design cost",
    intent: "informational",
    volume: "6,400",
    difficulty: "24% Easy",
    cpc: "$2.60",
  },
];

interface Props {
  onSearchRedirect?: (keyword: string) => void;
}

export default function KeywordToolShowcase({ onSearchRedirect }: Props) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [inputVal, setInputVal] = useState("seo tools");
  const [region, setRegion] = useState("us");
  const [language, setLanguage] = useState("en");
  const [activeMockupTab, setActiveMockupTab] = useState<
    "overview" | "clusters" | "serp"
  >("overview");

  const handleLaunch = (kwToUse?: string) => {
    const clean = (kwToUse !== undefined ? kwToUse : inputVal).trim();
    const finalKw = clean || "seo tools";

    if (onSearchRedirect) {
      onSearchRedirect(finalKw);
      return;
    }

    const targetUrl = `/seo/tools/keyword-research?q=${encodeURIComponent(
      finalKw
    )}&region=${region}&language=${language}&autostart=true`;

    if (isAuthenticated) {
      router.push(targetUrl);
    } else {
      router.push(`/signup?redirect=${encodeURIComponent(targetUrl)}`);
    }
  };

  return (
    <section className={styles.section} id="tool-showcase">
      <div className={styles.container}>
        {/* Section Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
        >
          <span className={styles.badge}>
            <Sparkles size={14} />
            Live Keyword Intelligence Platform
          </span>
          <h2 className={styles.title}>
            Next-Generation Keyword Research{" "}
            <span className={styles.titleAccent}>Built for Modern SEOs</span>
          </h2>
          <p className={styles.desc}>
            Scrape hundreds of Google autocomplete queries, analyze search
            intent, uncover topic clusters, and spy on Page 1 SERP competitors
            in seconds.
          </p>
        </motion.div>

        {/* ── 1. Interactive Launch Bar Card ── */}
        <motion.div
          className={styles.launchCard}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className={styles.launchMainRow}>
            <div className={styles.inputWrap}>
              <Search className={styles.inputIcon} size={18} />
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLaunch()}
                placeholder="Enter seed topic (e.g., vpn, email marketing, shopify)..."
                className={styles.input}
              />
            </div>

            <div className={styles.selectsGroup}>
              <CustomDropdown
                value={region}
                onChange={setRegion}
                options={COUNTRY_OPTIONS}
                headerTitle="Target Country / Region"
                defaultIcon={<Globe size={15} color="#64748b" />}
              />

              <CustomDropdown
                value={language}
                onChange={setLanguage}
                options={LANGUAGE_OPTIONS}
                headerTitle="Target Language"
                defaultIcon={<Languages size={15} color="#64748b" />}
              />

              <button
                type="button"
                onClick={() => handleLaunch()}
                className={styles.launchBtn}
              >
                <Sparkles size={16} />
                Explore In Workspace
              </button>
            </div>
          </div>

          <div className={styles.launchOptionsRow}>
            <div className={styles.quickSeedsWrap}>
              <span className={styles.quickSeedsLabel}>Popular Seeds:</span>
              {QUICK_SEEDS.map((seed) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => {
                    setInputVal(seed);
                    handleLaunch(seed);
                  }}
                  className={styles.seedChip}
                >
                  {seed}
                </button>
              ))}
            </div>

            <div className={styles.accessNote}>
              <Gift size={15} color="#ff6b35" />
              <span>Includes 50 Free Search Credits on Sign Up</span>
            </div>
          </div>
        </motion.div>

        {/* ── 2. Interactive Feature Mockup Showcase ── */}
        <motion.div
          className={styles.showcaseCard}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          {/* Top dark bar */}
          <div className={styles.showcaseTopBar}>
            <div className={styles.showcaseTitleGroup}>
              <div className={styles.showcaseDots}>
                <span />
                <span />
                <span />
              </div>
              <span className={styles.showcaseLabel}>
                Workspace Preview: Keyword Intelligence Hub
              </span>
              <span className={styles.showcaseQueryBadge}>
                <Search size={12} />
                Seed: &quot;{inputVal || "seo tools"}&quot;
              </span>
            </div>

            <div className={styles.showcaseTabsNav}>
              <button
                type="button"
                onClick={() => setActiveMockupTab("overview")}
                className={`${styles.showcaseTabBtn} ${
                  activeMockupTab === "overview"
                    ? styles.showcaseTabBtnActive
                    : ""
                }`}
              >
                Overview & Metrics
              </button>
              <button
                type="button"
                onClick={() => setActiveMockupTab("clusters")}
                className={`${styles.showcaseTabBtn} ${
                  activeMockupTab === "clusters"
                    ? styles.showcaseTabBtnActive
                    : ""
                }`}
              >
                Strategy & Clusters
              </button>
              <button
                type="button"
                onClick={() => setActiveMockupTab("serp")}
                className={`${styles.showcaseTabBtn} ${
                  activeMockupTab === "serp"
                    ? styles.showcaseTabBtnActive
                    : ""
                }`}
              >
                SERP Competitors
              </button>
            </div>
          </div>

          <div className={styles.showcaseBody}>
            {/* Mockup Metrics Cards */}
            <div className={styles.mockupGrid}>
              <div className={styles.mockupCard}>
                <div className={styles.mockupCardHeader}>
                  <span className={styles.mockupCardTitle}>
                    <BarChart3 size={14} color="#ff6b35" /> Search Volume
                  </span>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "#10b981",
                      background: "rgba(16, 185, 129, 0.1)",
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                    }}
                  >
                    +18% MoM
                  </span>
                </div>
                <div className={styles.mockupValue}>18,100/mo</div>
                <div className={styles.mockupMeta}>
                  Global Volume: 74,200 queries across US, IN, UK, CA
                </div>
              </div>

              <div className={styles.mockupCard}>
                <div className={styles.mockupCardHeader}>
                  <span className={styles.mockupCardTitle}>
                    <TrendingUp size={14} color="#10b981" /> Keyword Difficulty
                  </span>
                  <span className={styles.intentBadge}>
                    <BookOpen size={12} /> Informational
                  </span>
                </div>
                <div className={styles.kdDonut}>
                  <span className={styles.kdScore}>28% Easy</span>
                  <span style={{ fontSize: "0.82rem", color: "#64748b" }}>
                    High ranking probability with well-structured content
                  </span>
                </div>
              </div>

              <div className={styles.mockupCard}>
                <div className={styles.mockupCardHeader}>
                  <span className={styles.mockupCardTitle}>
                    <ShoppingBag size={14} color="#2563eb" /> Commercial CPC
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                    Competition: Low
                  </span>
                </div>
                <div className={styles.mockupValue}>$1.40</div>
                <div className={styles.mockupMeta}>
                  Estimated Google Ads click value & buying intent
                </div>
              </div>

              <div className={styles.mockupCard}>
                <div className={styles.mockupCardHeader}>
                  <span className={styles.mockupCardTitle}>
                    <Layers size={14} color="#7c3aed" /> Total Discovered
                  </span>
                  <span style={{ fontSize: "0.78rem", color: "#10b981" }}>
                    100% Deduplicated
                  </span>
                </div>
                <div className={styles.mockupValue}>312 Keywords</div>
                <div className={styles.mockupMeta}>
                  142 Questions • 84 Prepositions • 86 Long-Tails
                </div>
              </div>
            </div>

            {/* Sample Table Preview with Fade Overlay */}
            <div className={styles.sampleTableWrap}>
              <div className={styles.sampleTableHead}>
                <span>Keyword Phrase</span>
                <span>Search Intent</span>
                <span>Search Volume</span>
                <span>Difficulty</span>
                <span>Est. CPC</span>
              </div>
              {SAMPLE_KEYWORDS.map((item, idx) => (
                <div key={idx} className={styles.sampleTableRow}>
                  <span className={styles.sampleKw}>{item.keyword}</span>
                  <span>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        textTransform: "capitalize",
                        padding: "0.2rem 0.55rem",
                        borderRadius: "9999px",
                        background:
                          item.intent === "commercial"
                            ? "rgba(255, 107, 53, 0.1)"
                            : item.intent === "transactional"
                            ? "rgba(16, 185, 129, 0.1)"
                            : "rgba(37, 99, 235, 0.1)",
                        color:
                          item.intent === "commercial"
                            ? "#ff6b35"
                            : item.intent === "transactional"
                            ? "#10b981"
                            : "#2563eb",
                      }}
                    >
                      {item.intent}
                    </span>
                  </span>
                  <span style={{ fontWeight: 600 }}>{item.volume}</span>
                  <span style={{ color: "#10b981", fontWeight: 600 }}>
                    {item.difficulty}
                  </span>
                  <span style={{ fontWeight: 600 }}>{item.cpc}</span>
                </div>
              ))}
            </div>

            {/* Fade overlay with CTA */}
            <div className={styles.sampleOverlay}>
              <button
                type="button"
                onClick={() => handleLaunch()}
                className={styles.unlockCtaBtn}
              >
                <Lock size={15} color="#ff6b35" />
                Unlock Full List for &quot;{inputVal || "seo tools"}&quot; (300+
                Keywords)
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── 3. High-Converting Call to Action Banner ── */}
        <motion.div
          className={styles.ctaBanner}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
        >
          <div className={styles.ctaBannerLeft}>
            <span className={styles.ctaBannerBadge}>
              <Zap size={13} /> Immediate Workspace Access
            </span>
            <h3 className={styles.ctaBannerTitle}>
              Stop Guessing Keywords. Start Dominating Google.
            </h3>
            <p className={styles.ctaBannerDesc}>
              Join thousands of creators, digital agencies, and SEO specialists
              growing organic traffic with Fusiontools Intelligence.
            </p>
            <div className={styles.ctaBannerPerks}>
              <span>
                <CheckCircle2 size={15} color="#10b981" /> 50 Free Credits on
                Signup
              </span>
              <span>
                <ShieldCheck size={15} color="#10b981" /> No Credit Card
                Required
              </span>
              <span>
                <ArrowRight size={15} color="#ff6b35" /> CSV & Clipboard Export
              </span>
            </div>
          </div>

          <div className={styles.ctaBannerRight}>
            <Link
              href={`/signup?redirect=${encodeURIComponent(
                `/seo/tools/keyword-research?q=${encodeURIComponent(
                  inputVal || "seo tools"
                )}&autostart=true`
              )}`}
              className={styles.primarySignupBtn}
            >
              <Sparkles size={16} />
              Start Free (50 Credits)
            </Link>
            <Link
              href={`/login?redirect=${encodeURIComponent(
                `/seo/tools/keyword-research?q=${encodeURIComponent(
                  inputVal || "seo tools"
                )}&autostart=true`
              )}`}
              className={styles.secondaryLoginBtn}
            >
              Already have an account? Log In
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
