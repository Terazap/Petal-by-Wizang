import { sha256Hex } from './crypto.ts';
import { DEFAULT_PROJECT_RULES, type Env, type ProjectKeyRecord } from './types.ts';

export type AuthResult =
  | { ok: true; project: ProjectKeyRecord; keyHash: string }
  | { ok: false; status: 401 | 403 | 429; error: string };

const DEV_TEST_KEY = 'bg_test_local_dev';

function mergeRules(partial?: Partial<ProjectKeyRecord['rules']>): ProjectKeyRecord['rules'] {
  return {
    ...DEFAULT_PROJECT_RULES,
    ...(partial ?? {}),
  };
}

export async function authenticateRequest(request: Request, env: Env): Promise<AuthResult> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing Authorization: Bearer <api_key> header' };
  }

  const apiKey = authHeader.slice(7).trim();
  if (!apiKey.startsWith('bg_live_') && !apiKey.startsWith('bg_test_')) {
    return { ok: false, status: 401, error: 'Invalid API key prefix' };
  }

  const keyHash = await sha256Hex(apiKey);
  const rawRecord = await env.BG_KV.get(`key:${keyHash}`);

  let project: ProjectKeyRecord | null = null;
  if (rawRecord) {
    try {
      const parsed = JSON.parse(rawRecord) as ProjectKeyRecord;
      project = {
        ...parsed,
        trialValueUsd: parsed.trialValueUsd ?? 0.5,
        monthlyLimit: parsed.monthlyLimit ?? 2500,
        rules: mergeRules(parsed.rules),
      };
    } catch {
      return { ok: false, status: 401, error: 'Corrupted API key record' };
    }
  } else if (env.ENVIRONMENT === 'development' && apiKey === DEV_TEST_KEY) {
    project = {
      projectId: 'proj_local_dev',
      userId: 'user_local_dev',
      status: 'active',
      monthlyLimit: 2500,
      trialValueUsd: 0.5,
      rules: { ...DEFAULT_PROJECT_RULES },
    };
  }

  if (!project) {
    return { ok: false, status: 401, error: 'Invalid API key' };
  }

  if (project.status !== 'active') {
    return { ok: false, status: 403, error: 'API key has been revoked' };
  }

  const monthKey = new Date().toISOString().slice(0, 7);
  const quotaKey = `quota:${project.projectId}:${monthKey}`;
  const currentUsageStr = await env.BG_KV.get(quotaKey);
  const currentUsage = currentUsageStr ? parseInt(currentUsageStr, 10) || 0 : 0;

  // Allow a 10% soft buffer above monthlyLimit so active apps do not break abruptly.
  const hardCutoff = Math.ceil(project.monthlyLimit * 1.1);
  if (currentUsage >= hardCutoff) {
    return { ok: false, status: 429, error: 'Monthly BurnGuard check quota exceeded' };
  }

  return { ok: true, project, keyHash };
}

export async function incrementMonthlyQuota(kv: KVNamespace, projectId: string): Promise<void> {
  const monthKey = new Date().toISOString().slice(0, 7);
  const quotaKey = `quota:${projectId}:${monthKey}`;
  const currentStr = await kv.get(quotaKey);
  const nextCount = (currentStr ? parseInt(currentStr, 10) || 0 : 0) + 1;
  await kv.put(quotaKey, String(nextCount), { expirationTtl: 60 * 60 * 24 * 35 });
}
