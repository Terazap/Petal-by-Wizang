import type {
  BudgetBlockReason,
  CheckBudgetRequest,
  CheckBudgetResponse,
  ProjectKeyRecord,
  ReportUsageRequest,
  ReportUsageResponse,
} from './types.ts';

interface ModelRate {
  inputPer1M: number;
  outputPer1M: number;
}

// USD per 1M tokens. Unknown models use a safe conservative fallback.
const MODEL_PRICING: Record<string, ModelRate> = {
  'gpt-4o': { inputPer1M: 2.5, outputPer1M: 10.0 },
  'gpt-4o-mini': { inputPer1M: 0.15, outputPer1M: 0.6 },
  'gpt-4.1': { inputPer1M: 2.0, outputPer1M: 8.0 },
  'gpt-4.1-mini': { inputPer1M: 0.4, outputPer1M: 1.6 },
  'gpt-4.1-nano': { inputPer1M: 0.1, outputPer1M: 0.4 },
  'claude-sonnet-4': { inputPer1M: 3.0, outputPer1M: 15.0 },
  'claude-3-5-sonnet': { inputPer1M: 3.0, outputPer1M: 15.0 },
  'claude-3-5-haiku': { inputPer1M: 0.8, outputPer1M: 4.0 },
  'gemini-2.5-pro': { inputPer1M: 1.25, outputPer1M: 10.0 },
  'gemini-2.5-flash': { inputPer1M: 0.15, outputPer1M: 0.6 },
  'llama-3.3-70b': { inputPer1M: 0.59, outputPer1M: 0.79 },
  'llama-3.1-8b-instant': { inputPer1M: 0.05, outputPer1M: 0.08 },
};

const FALLBACK_RATE: ModelRate = { inputPer1M: 1.0, outputPer1M: 3.0 };
const BURST_TTL_SECONDS = 120;
const SPEND_TTL_SECONDS = 60 * 60 * 24 * 32;

export function calculateCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const key = model.trim().toLowerCase();
  const rate = MODEL_PRICING[key] ?? FALLBACK_RATE;
  const safeIn = Math.max(0, inputTokens);
  const safeOut = Math.max(0, outputTokens);
  const cost = (safeIn / 1_000_000) * rate.inputPer1M + (safeOut / 1_000_000) * rate.outputPer1M;
  return Number(cost.toFixed(6));
}

function getSpendKey(projectId: string, userId: string): string {
  const month = new Date().toISOString().slice(0, 7);
  return `spend:${projectId}:${userId}:${month}`;
}

export async function evaluateBudget(
  kv: KVNamespace,
  project: ProjectKeyRecord,
  input: CheckBudgetRequest
): Promise<CheckBudgetResponse> {
  const startedAt = Date.now();
  const { rules, projectId } = project;
  const plan = input.plan === 'pro' ? 'pro' : 'free';
  const limitUsd =
    typeof input.maxCostUsd === 'number' && input.maxCostUsd >= 0
      ? input.maxCostUsd
      : plan === 'pro'
        ? rules.proMonthlyUsdCap
        : rules.freeMonthlyUsdCap;

  const estimatedCostUsd = calculateCostUsd(
    input.model || 'unknown',
    input.estimatedInputTokens ?? 500,
    input.estimatedOutputTokens ?? 500
  );

  const spendKey = getSpendKey(projectId, input.userId);
  const spentStr = await kv.get(spendKey);
  const spentUsd = spentStr ? parseFloat(spentStr) || 0 : 0;

  const minuteBucket = new Date().toISOString().slice(0, 16);
  const burstKey = `burst:${projectId}:${input.userId}:${minuteBucket}`;
  const burstStr = await kv.get(burstKey);
  const currentBurst = burstStr ? parseInt(burstStr, 10) || 0 : 0;
  const nextBurst = currentBurst + 1;

  let reason: BudgetBlockReason = 'ok';
  if (plan === 'free' && rules.emergencyFreezeFreeTier) {
    reason = 'emergency_freeze';
  } else if (
    typeof input.promptChars === 'number' &&
    input.promptChars > rules.maxPromptChars
  ) {
    reason = 'prompt_too_large';
  } else if (nextBurst > rules.maxRequestsPerMinute) {
    reason = 'rate_limit_exceeded';
  } else if (spentUsd + estimatedCostUsd > limitUsd) {
    reason = 'budget_exceeded';
  }

  // Always count incoming requests for burst tracking so hammering keeps failing fast.
  await kv.put(burstKey, String(nextBurst), { expirationTtl: BURST_TTL_SECONDS });

  const remainingUsd = Number(Math.max(0, limitUsd - spentUsd).toFixed(6));

  return {
    allowed: reason === 'ok',
    reason,
    spentUsd: Number(spentUsd.toFixed(6)),
    estimatedCostUsd,
    limitUsd,
    remainingUsd,
    requestsThisMinute: nextBurst,
    latencyMs: Date.now() - startedAt,
  };
}

export async function recordUsage(
  kv: KVNamespace,
  project: ProjectKeyRecord,
  input: ReportUsageRequest
): Promise<ReportUsageResponse> {
  const startedAt = Date.now();
  const costUsd = calculateCostUsd(input.model || 'unknown', input.inputTokens, input.outputTokens);
  const spendKey = getSpendKey(project.projectId, input.userId);

  const spentStr = await kv.get(spendKey);
  const prevSpent = spentStr ? parseFloat(spentStr) || 0 : 0;
  const totalSpentUsd = Number((prevSpent + costUsd).toFixed(6));

  await kv.put(spendKey, String(totalSpentUsd), { expirationTtl: SPEND_TTL_SECONDS });

  return {
    recorded: true,
    costUsd,
    totalSpentUsd,
    latencyMs: Date.now() - startedAt,
  };
}
