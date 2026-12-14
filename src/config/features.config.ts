// src/config/features.config.ts

export type FeatureKey =
  | "AUTH_SIGNUP"
  | "BILLING_RAZORPAY"
  | "WORKSPACE_COLLABORATION"
  | "SEO_KEYWORD_INTELLIGENCE"
  | "SEO_DOMAIN_INTELLIGENCE"
  | "SEO_TECHNICAL_AUDIT"
  | "SEO_RANK_TRACKER"
  | "SEO_CONTENT_INTELLIGENCE"
  | "SEO_PROJECTS"
  | "PDF_EXPORT";

export interface FeatureFlag {
  name: FeatureKey;
  enabled: boolean;
  description: string;
  requiresAuth: boolean;
  requiresSubscription: boolean;
  creditCost: number;
  beta?: boolean;
}

export const DEFAULT_FEATURES: Record<FeatureKey, FeatureFlag> = {
  AUTH_SIGNUP: {
    name: "AUTH_SIGNUP",
    enabled: true,
    description: "User registration and workspace creation",
    requiresAuth: false,
    requiresSubscription: false,
    creditCost: 0,
  },
  BILLING_RAZORPAY: {
    name: "BILLING_RAZORPAY",
    enabled: true,
    description: "Razorpay billing & credit pack top-ups",
    requiresAuth: true,
    requiresSubscription: false,
    creditCost: 0,
  },
  WORKSPACE_COLLABORATION: {
    name: "WORKSPACE_COLLABORATION",
    enabled: true,
    description: "Team workspaces and member invites",
    requiresAuth: true,
    requiresSubscription: true,
    creditCost: 0,
  },
  SEO_KEYWORD_INTELLIGENCE: {
    name: "SEO_KEYWORD_INTELLIGENCE",
    enabled: true,
    description: "Keyword volume, difficulty, intent & suggestions",
    requiresAuth: false,
    requiresSubscription: false,
    creditCost: 1,
  },
  SEO_DOMAIN_INTELLIGENCE: {
    name: "SEO_DOMAIN_INTELLIGENCE",
    enabled: true,
    description: "Domain overview, backlinks and top pages",
    requiresAuth: true,
    requiresSubscription: false,
    creditCost: 2,
  },
  SEO_TECHNICAL_AUDIT: {
    name: "SEO_TECHNICAL_AUDIT",
    enabled: true,
    description: "Multi-page technical audit and broken link check",
    requiresAuth: true,
    requiresSubscription: true,
    creditCost: 5,
  },
  SEO_RANK_TRACKER: {
    name: "SEO_RANK_TRACKER",
    enabled: true,
    description: "Daily position tracking across Google search",
    requiresAuth: true,
    requiresSubscription: true,
    creditCost: 1,
  },
  SEO_CONTENT_INTELLIGENCE: {
    name: "SEO_CONTENT_INTELLIGENCE",
    enabled: true,
    description: "Tiptap SEO content editor with NLP keywords",
    requiresAuth: true,
    requiresSubscription: false,
    creditCost: 1,
  },
  SEO_PROJECTS: {
    name: "SEO_PROJECTS",
    enabled: true,
    description: "Workspace client domains, persistent rank watchlists & automated reports",
    requiresAuth: true,
    requiresSubscription: false,
    creditCost: 0,
  },
  PDF_EXPORT: {
    name: "PDF_EXPORT",
    enabled: true,
    description: "White-label PDF exports for SEO audits",
    requiresAuth: true,
    requiresSubscription: true,
    creditCost: 2,
  },
};

/**
 * Check if a feature is enabled on the client side
 */
export const isClientFeatureEnabled = (
  key: FeatureKey,
  overrideFeatures?: Record<string, { enabled: boolean }>
): boolean => {
  if (overrideFeatures && overrideFeatures[key] !== undefined) {
    return overrideFeatures[key].enabled;
  }
  return DEFAULT_FEATURES[key]?.enabled ?? false;
};
