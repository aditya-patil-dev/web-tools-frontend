// src/lib/api/projects.ts
import { api } from "./api";

export interface ProjectSettings {
  agencyName?: string;
  agencyLogoUrl?: string;
  reportTitle?: string;
  emailAlerts?: boolean;
  alertEmail?: string;
  primaryColor?: string;
}

export interface ProjectItem {
  id: number;
  workspace_id: number;
  domain_name: string;
  project_name: string;
  target_country: string;
  health_score: number;
  average_rank: number | null;
  tracked_keywords_count: number;
  settings: ProjectSettings;
  last_crawled_at: string | null;
  last_rank_checked_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TrackedKeywordItem {
  id: number;
  project_id: number;
  keyword: string;
  target_url: string | null;
  latest_rank: number | null;
  previous_rank: number | null;
  change: number;
  serp_features: {
    featuredSnippet?: boolean;
    peopleAlsoAsk?: boolean;
    localPack?: boolean;
    videoCarousel?: boolean;
  };
  last_checked_at: string | null;
  created_at: string;
}

export interface ProjectDetailResponse {
  project: ProjectItem;
  keywords: TrackedKeywordItem[];
  latestAudit: {
    id: number;
    job_id: string;
    health_score: number;
    pages_crawled: number;
    total_issues: number;
    issues_breakdown: any;
    created_at: string;
  } | null;
}

export interface ProjectReportData {
  reportMeta: {
    generatedAt: string;
    agencyName: string;
    agencyLogo: string | null;
    reportTitle: string;
  };
  project: {
    id: number;
    name: string;
    domain: string;
    country: string;
    healthScore: number;
    averageRank: number;
    trackedKeywordsCount: number;
  };
  rankingSummary: {
    totalKeywords: number;
    top3Count: number;
    top10Count: number;
    gainedCount: number;
    lostCount: number;
    averageRank: number;
  };
  keywords: {
    keyword: string;
    rank: number | null;
    change: number;
    url: string | null;
    serpFeatures: any;
  }[];
  technicalAudit: {
    healthScore: number;
    pagesCrawled: number;
    totalIssues: number;
    issuesBreakdown: any;
    crawledAt: string;
  } | null;
}

/**
 * List all projects for current workspace
 */
export async function fetchProjects(): Promise<ProjectItem[]> {
  const res = await api.get<{ success: boolean; data: ProjectItem[] }>("/projects");
  return res.data;
}

/**
 * Fetch a single project with keywords and latest audit
 */
export async function fetchProjectById(projectId: number): Promise<ProjectDetailResponse> {
  const res = await api.get<{ success: boolean; data: ProjectDetailResponse }>(`/projects/${projectId}`);
  return res.data;
}

/**
 * Create a new SEO project
 */
export async function createProject(data: {
  domain: string;
  projectName?: string;
  country?: string;
  keywords?: string[];
  settings?: ProjectSettings;
}): Promise<ProjectDetailResponse> {
  const res = await api.post<{ success: boolean; data: ProjectDetailResponse }>("/projects", data);
  return res.data;
}

/**
 * Delete a project
 */
export async function deleteProject(projectId: number): Promise<void> {
  await api.delete(`/projects/${projectId}`);
}

/**
 * Add keywords to a project
 */
export async function addProjectKeywords(
  projectId: number,
  keywords: string[]
): Promise<{ addedCount: number }> {
  const res = await api.post<{ success: boolean; data: { addedCount: number } }>(
    `/projects/${projectId}/keywords`,
    { keywords }
  );
  return res.data;
}

/**
 * Remove a keyword from project tracking
 */
export async function deleteProjectKeyword(projectId: number, keywordId: number): Promise<void> {
  await api.delete(`/projects/${projectId}/keywords/${keywordId}`);
}

/**
 * Update project settings & agency branding
 */
export async function updateProjectSettings(
  projectId: number,
  settings: ProjectSettings,
  projectName?: string
): Promise<ProjectDetailResponse> {
  const res = await api.patch<{ success: boolean; data: ProjectDetailResponse }>(
    `/projects/${projectId}/settings`,
    { settings, projectName }
  );
  return res.data;
}

/**
 * Trigger immediate refresh of keyword rankings
 */
export async function refreshProjectRankings(projectId: number): Promise<ProjectDetailResponse> {
  const res = await api.post<{ success: boolean; data: ProjectDetailResponse }>(
    `/projects/${projectId}/rank-refresh`
  );
  return res.data;
}

/**
 * Fetch complete report JSON for white-label PDF generation
 */
export async function fetchProjectReport(projectId: number): Promise<ProjectReportData> {
  const res = await api.get<{ success: boolean; data: ProjectReportData }>(
    `/projects/${projectId}/report`
  );
  return res.data;
}

/**
 * Dispatch automated weekly email digest
 */
export async function sendProjectDigestEmail(
  projectId: number,
  recipientEmail?: string
): Promise<{ status: string; to: string }> {
  const res = await api.post<{ success: boolean; data: { status: string; to: string } }>(
    `/projects/${projectId}/digest-email`,
    { recipientEmail }
  );
  return res.data;
}
