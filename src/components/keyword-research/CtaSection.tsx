// src/components/keyword-research/CtaSection.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import styles from "./CtaSection.module.css";

interface Props {
  onAnalyze: (kw: string) => void;
}

export default function CtaSection({ onAnalyze }: Props) {
  const [val, setVal] = useState("");

  const handleSubmit = () => {
    onAnalyze(val.trim() || "seo tools");
  };

  return (
    <section className={styles.section}>
      <div className={styles.bg} />
      <motion.div
        className={styles.inner}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
      >
        <span className={styles.label}>Boost Organic Traffic</span>
        <h2 className={styles.title}>
          Stop Guessing.<br />Start Ranking Today.
        </h2>
        <p className={styles.desc}>
          Get 50 free search credits on sign up. Type any seed topic to instantly
          unlock hundreds of high-ranking keyword opportunities.
        </p>
        <div className={styles.ctaRow}>
          <input
            type="text"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="Enter seed topic (e.g. ecommerce, vpn)..."
            className={styles.ctaInput}
          />
          <button type="button" className={styles.ctaBtn} onClick={handleSubmit}>
            Try Free <ArrowRight size={16} />
          </button>
        </div>

        <div
          style={{
            marginTop: "1.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5rem",
            flexWrap: "wrap",
            fontSize: "0.88rem",
          }}
        >
          <Link
            href="/signup?redirect=/seo/tools/keyword-research"
            style={{
              color: "#ffffff",
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              textDecoration: "none",
            }}
          >
            <Sparkles size={14} color="#ff6b35" /> Create Free Account (50 Credits)
          </Link>
          <span style={{ color: "#475569" }}>•</span>
          <Link
            href="/login?redirect=/seo/tools/keyword-research"
            style={{ color: "#94a3b8", textDecoration: "none" }}
          >
            Already a member? Log In
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
