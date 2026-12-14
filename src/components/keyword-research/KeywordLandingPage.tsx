// src/components/keyword-research/KeywordLandingPage.tsx
"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import HeroSection from "./HeroSection";
import HowItWorks from "./HowItWorks";
import KeywordToolShowcase from "./KeywordToolShowcase";
import TestimonialsSection from "./TestimonialsSection";
import CtaSection from "./CtaSection";
import styles from "./keyword-research.module.css";
import { useAuth } from "@/context/AuthContext";

export default function KeywordLandingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleLaunchKeyword = useCallback(
    (kw: string) => {
      const clean = kw.trim() || "seo tools";
      const targetUrl = `/seo/tools/keyword-research?q=${encodeURIComponent(
        clean
      )}&autostart=true`;

      if (isAuthenticated) {
        router.push(targetUrl);
      } else {
        router.push(`/signup?redirect=${encodeURIComponent(targetUrl)}`);
      }
    },
    [isAuthenticated, router]
  );

  const handleScrollToShowcase = useCallback(() => {
    const el = document.getElementById("tool-showcase");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className={styles.page}>
      <HeroSection
        onAnalyze={handleLaunchKeyword}
        scrollToTool={handleScrollToShowcase}
      />
      <HowItWorks />
      <KeywordToolShowcase onSearchRedirect={handleLaunchKeyword} />
      <TestimonialsSection />
      <CtaSection onAnalyze={handleLaunchKeyword} />
    </div>
  );
}
