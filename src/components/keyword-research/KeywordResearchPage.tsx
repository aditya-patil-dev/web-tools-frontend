// src/components/keyword-research/KeywordResearchPage.tsx
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import HeroSection from "./HeroSection";
import HowItWorks from "./HowItWorks";
import ToolSection from "./ToolSection";
import TestimonialsSection from "./TestimonialsSection";
import CtaSection from "./CtaSection";
import ToolFeedbackWidget from "@/components/tools/ToolFeedbackWidget";
import styles from "./keyword-research.module.css";
import { fetchKeywordResearch } from "@/services/keyword.api";
import type { ResearchApiResponse } from "@/types/keyword-research.types";

const KEYWORD_TOOL_SLUG = "keyword-research";

const KEYWORD_DISLIKE_ISSUES = [
  "Not enough keywords",
  "Inaccurate search intent",
  "Missing search volume",
  "Too slow",
  "CSV export issue",
  "Confusing interface",
];

const KEYWORD_FEATURE_SUGGESTIONS = [
  "Search volume & CPC",
  "Keyword difficulty score",
  "Competitor gap analysis",
  "Saved keyword lists",
  "SERP rank tracking",
  "Bulk seed import",
];

export default function KeywordResearchPage() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const [apiResult, setApiResult] = useState<ResearchApiResponse | null>(null);
  const toolRef = useRef<HTMLDivElement>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const cancelPendingTimer = () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
    };

    window.addEventListener("tool_action_completed", cancelPendingTimer);
    return () => {
      window.removeEventListener("tool_action_completed", cancelPendingTimer);
      cancelPendingTimer();
    };
  }, []);

  const scrollToTool = useCallback(() => {
    toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleAnalyze = useCallback(
    async (
      kw: string,
      options?: {
        region?: string;
        language?: string;
        includeAlphabet?: boolean;
      }
    ) => {
      const cleanKw = kw.trim();
      if (!cleanKw) return;

      setQuery(cleanKw);
      setIsLoading(true);
      scrollToTool();

      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }

      try {
        const data = await fetchKeywordResearch({
          query: cleanKw,
          region: options?.region || "us",
          language: options?.language || "en",
          depth: 1,
          include_questions: true,
          include_prepositions: true,
          include_alphabet: options?.includeAlphabet || false,
          export_csv: true,
        });

        setApiResult(data);
        setHasResults(true);

        if (
          typeof window !== "undefined" &&
          !localStorage.getItem(`tool_feedback_${KEYWORD_TOOL_SLUG}`)
        ) {
          feedbackTimerRef.current = setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent("tool_action_completed", {
                detail: { toolSlug: KEYWORD_TOOL_SLUG, action: "search" },
              })
            );
          }, 6000);
        }
      } catch (err) {
        console.error("[KeywordResearchPage] Search failed:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [scrollToTool]
  );

  return (
    <div className={styles.page}>
      <HeroSection onAnalyze={handleAnalyze} scrollToTool={scrollToTool} />
      <HowItWorks />
      <div ref={toolRef}>
        <ToolSection
          query={query}
          isLoading={isLoading}
          hasResults={hasResults}
          apiResult={apiResult}
          onAnalyze={handleAnalyze}
        />
      </div>
      <TestimonialsSection />
      <CtaSection onAnalyze={handleAnalyze} />
      <ToolFeedbackWidget
        toolSlug={KEYWORD_TOOL_SLUG}
        dislikeIssues={KEYWORD_DISLIKE_ISSUES}
        featureSuggestions={KEYWORD_FEATURE_SUGGESTIONS}
      />
    </div>
  );
}
