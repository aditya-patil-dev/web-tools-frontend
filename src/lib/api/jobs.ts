// src/lib/api/jobs.ts
import { api } from "./api";

export interface StartSiteAuditResponse {
  success: boolean;
  message: string;
  data: {
    jobId: string;
    targetUrl: string;
    status: string;
    websocket_event: string;
  };
}

export interface PageAuditIssue {
  type: "error" | "warning" | "notice";
  code: string;
  message: string;
}

export interface PageAuditResult {
  url: string;
  statusCode: number;
  responseTimeMs: number;
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  h1Tags: string[];
  h2Count: number;
  imagesCount: number;
  imagesMissingAlt: number;
  canonicalUrl: string | null;
  hasViewport: boolean;
  hasOpenGraph: boolean;
  issues: PageAuditIssue[];
}

export interface FullAuditReport {
  jobId: string;
  targetUrl: string;
  healthScore: number;
  pagesCrawled: number;
  totalIssues: number;
  errorsCount: number;
  warningsCount: number;
  noticesCount: number;
  pages: PageAuditResult[];
  completedAt: string;
}

export interface AuditJobStatusResponse {
  success: boolean;
  data: {
    jobId: string;
    type: "site_audit";
    status: "queued" | "active" | "completed" | "failed";
    result?: FullAuditReport;
    error?: string;
  };
}

export interface RankResultItem {
  keyword: string;
  domain: string;
  rank: number | null;
  previousRank: number | null;
  change: number;
  url: string | null;
  serpFeatures: {
    featuredSnippet: boolean;
    peopleAlsoAsk: boolean;
    localPack: boolean;
    videoCarousel: boolean;
  };
}

export interface RankJobStatusResponse {
  success: boolean;
  data: {
    jobId: string;
    type: "rank_check";
    status: "queued" | "active" | "completed" | "failed";
    result?: {
      domain: string;
      results: RankResultItem[];
      averagePosition: number;
      top3Count: number;
      top10Count: number;
    };
    error?: string;
  };
}

/**
 * Start a recursive technical site audit job
 */
export async function startSiteAudit(targetUrl: string, maxPages: number = 25): Promise<StartSiteAuditResponse> {
  return await api.post<StartSiteAuditResponse>("/jobs/site-audit", {
    target_url: targetUrl,
    max_pages: maxPages,
  });
}

/**
 * Fetch progress or completed report of a site audit job
 */
export async function getSiteAuditStatus(jobId: string): Promise<AuditJobStatusResponse["data"]> {
  const res = await api.get<AuditJobStatusResponse>(`/jobs/site-audit/${jobId}`);
  return res.data;
}

/**
 * Start a Google search ranking check job
 */
export async function startRankCheck(
  domain: string,
  keywords: string[],
  country: string = "us"
): Promise<{ success: boolean; data: { jobId: string; domain: string; status: string } }> {
  return await api.post("/jobs/rank-check", {
    domain,
    keywords,
    country,
  });
}

/**
 * Fetch rank check results
 */
export async function getRankCheckStatus(jobId: string): Promise<RankJobStatusResponse["data"]> {
  const res = await api.get<RankJobStatusResponse>(`/jobs/rank-check/${jobId}`);
  return res.data;
}
