// src/app/(workspace)/seo/tools/keyword-research/page.tsx
import { Metadata } from "next";
import KeywordResearchEngine from "@/components/keyword-research/KeywordResearchEngine";

export const metadata: Metadata = {
  title: "Keyword Suggestion & Intent Engine | Fusiontools Workspace",
  description:
    "Find hundreds of long-tail keywords, Google search suggestions, question queries, and search intent clusters for free. Boost your SEO rankings today.",
  keywords: [
    "keyword research tool",
    "free keyword tool",
    "google suggest scraper",
    "search intent analyzer",
    "long tail keyword generator",
    "question keywords finder",
    "seo tools",
  ],
  alternates: {
    canonical: "/seo/tools/keyword-research",
  },
  openGraph: {
    title: "Keyword Suggestion & Intent Engine | Fusiontools Workspace",
    description:
      "Instant Google autocomplete queries, search intent classification, and question-based keywords. 100% free with CSV export.",
    type: "website",
  },
};

export default function Page() {
  return (
    <div
      style={{
        background: "var(--bg-secondary, #f8fafc)",
        minHeight: "100vh",
        padding: "32px 20px 48px",
      }}
    >
      <KeywordResearchEngine standaloneMode={true} showTopHeader={true} />
    </div>
  );
}
