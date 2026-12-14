// src/lib/api/seo-tools.ts
import { api } from "./api";

export interface DomainKeywordItem {
  keyword: string;
  position: number;
  search_volume: number;
  cpc: number;
  traffic_share: number;
  url: string;
}

export interface DomainTopPageItem {
  url: string;
  traffic_percentage: number;
  estimated_visits: number;
  keywords_count: number;
}

export interface DomainCompetitorItem {
  domain: string;
  common_keywords: number;
  search_traffic: number;
  traffic_overlap_percent: number;
}

export interface DomainOverviewReport {
  domain: string;
  country: string;
  authority_score: number;
  organic_traffic: number;
  organic_keywords_count: number;
  paid_traffic: number;
  traffic_trend: { month: string; traffic: number }[];
  ranking_distribution: {
    top3: number;
    pos4_10: number;
    pos11_50: number;
    pos51_100: number;
  };
  backlinks: {
    total: number;
    referring_domains: number;
    dofollow_percent: number;
    nofollow_percent: number;
  };
  top_keywords: DomainKeywordItem[];
  top_pages: DomainTopPageItem[];
  competitors: DomainCompetitorItem[];
  analyzed_at: string;
}

export interface SemanticEntityRecommendation {
  entity: string;
  recommendedCount: number;
  currentCount: number;
  status: "missing" | "needs_more" | "optimal" | "too_many";
}

export interface ContentOptimizationReport {
  targetKeyword: string;
  contentScore: number;
  wordCount: number;
  recommendedWordCount: { min: number; max: number };
  characterCount: number;
  readingTimeMinutes: number;
  readability: {
    fleschKincaidScore: number;
    level: string;
  };
  keywordDensity: {
    keyword: string;
    count: number;
    densityPercent: number;
    status: "low" | "optimal" | "high";
  };
  headings: {
    h1Count: number;
    h2Count: number;
    h3Count: number;
    h1Tags: string[];
  };
  semanticEntities: SemanticEntityRecommendation[];
  actionableTips: string[];
}

/**
 * Fetch domain intelligence report
 */
export async function fetchDomainOverview(
  domain: string,
  country: string = "us"
): Promise<DomainOverviewReport> {
  const res = await api.get<{ success: boolean; data: DomainOverviewReport }>(
    `/seo-tools/domain-overview?domain=${encodeURIComponent(domain)}&country=${encodeURIComponent(country)}`
  );
  return res.data;
}

/**
 * Analyze article content for SEO metrics & LSI keywords
 */
export async function analyzeContentSEO(
  content: string,
  targetKeyword: string = ""
): Promise<ContentOptimizationReport> {
  const res = await api.post<{ success: boolean; data: ContentOptimizationReport }>(
    "/seo-tools/content-analyze",
    {
      content,
      target_keyword: targetKeyword,
    }
  );
  return res.data;
}
