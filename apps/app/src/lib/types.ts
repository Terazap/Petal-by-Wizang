export type PlanTier = "free" | "pro" | "scale" | "founding";

export interface ProjectRules {
  blockDisposable: boolean;
  normalizeAliases: boolean;
  checkMx: boolean;
  maxSignupsPerIp24h: number;
  maxSignupsPerCanonicalEmail: number;
  freeMonthlyUsdCap: number;
  proMonthlyUsdCap: number;
  maxRequestsPerMinute: number;
  maxPromptChars: number;
  emergencyFreezeFreeTier: boolean;
}

export const DEFAULT_PROJECT_RULES: ProjectRules = {
  blockDisposable: true,
  normalizeAliases: true,
  checkMx: true,
  maxSignupsPerIp24h: 2,
  maxSignupsPerCanonicalEmail: 1,
  freeMonthlyUsdCap: 0.15,
  proMonthlyUsdCap: 5.0,
  maxRequestsPerMinute: 15,
  maxPromptChars: 32000,
  emergencyFreezeFreeTier: false,
};

export interface ProjectKeyRecord {
  projectId: string;
  userId: string;
  status: "active" | "revoked";
  monthlyLimit: number;
  trialValueUsd: number;
  rules: ProjectRules;
}

export interface AppUser {
  id: string;
  clerk_user_id: string;
  email: string;
  plan: PlanTier;
  dodo_customer_id: string | null;
  monthly_check_limit: number;
  created_at: string;
}

export interface ProjectRecord {
  id: string;
  user_id: string;
  name: string;
  trial_value_usd: number;
  rules_json: ProjectRules;
  created_at: string;
}

export interface ApiKeyRecord {
  id: string;
  project_id: string;
  name: string;
  key_prefix: string;
  key_hash: string;
  status: "active" | "revoked";
  last_used_at: string | null;
  created_at: string;
}

export interface CheckLogRecord {
  id: string;
  project_id: string;
  event_type: "signup" | "budget" | "usage";
  verdict: "allow" | "block";
  reason: string;
  identifier_hash: string;
  domain: string | null;
  model: string | null;
  cost_usd: number;
  est_saved_usd: number;
  latency_ms: number;
  created_at: string;
}

export interface MonthlyUsageRecord {
  project_id: string;
  month: string;
  checks_count: number;
  blocked_count: number;
  est_saved_usd: number;
}
