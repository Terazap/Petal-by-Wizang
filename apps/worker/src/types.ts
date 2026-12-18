export interface Env {
  BG_KV: KVNamespace;
  DATABASE_URL?: string;
  LOG_SALT?: string;
  ENVIRONMENT?: string;
}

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
  status: 'active' | 'revoked';
  monthlyLimit: number;
  trialValueUsd: number;
  rules: ProjectRules;
}

export interface CheckSignupRequest {
  email: string;
  ip?: string;
  dryRun?: boolean;
}

export type SignupBlockReason =
  | 'ok'
  | 'invalid_email'
  | 'disposable_email'
  | 'invalid_mx'
  | 'duplicate_alias'
  | 'ip_limit_exceeded';

export interface CheckSignupResponse {
  allowed: boolean;
  reason: SignupBlockReason;
  canonicalEmail: string;
  domain: string;
  checks: {
    disposable: boolean;
    mxValid: boolean;
    duplicateAlias: boolean;
    ipLimited: boolean;
  };
  latencyMs: number;
}

export interface CheckBudgetRequest {
  userId: string;
  plan?: 'free' | 'pro';
  model: string;
  estimatedInputTokens?: number;
  estimatedOutputTokens?: number;
  promptChars?: number;
  maxCostUsd?: number;
}

export type BudgetBlockReason =
  | 'ok'
  | 'emergency_freeze'
  | 'prompt_too_large'
  | 'rate_limit_exceeded'
  | 'budget_exceeded';

export interface CheckBudgetResponse {
  allowed: boolean;
  reason: BudgetBlockReason;
  spentUsd: number;
  estimatedCostUsd: number;
  limitUsd: number;
  remainingUsd: number;
  requestsThisMinute: number;
  latencyMs: number;
}

export interface ReportUsageRequest {
  userId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export interface ReportUsageResponse {
  recorded: boolean;
  costUsd: number;
  totalSpentUsd: number;
  latencyMs: number;
}
