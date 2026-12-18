import { authenticateRequest, incrementMonthlyQuota } from './auth.ts';
import { evaluateBudget, recordUsage } from './budget.ts';
import { persistCheckLog } from './logger.ts';
import { evaluateSignup, type MxLookupFn } from './signup.ts';
import type {
  CheckBudgetRequest,
  CheckSignupRequest,
  Env,
  ReportUsageRequest,
} from './types.ts';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function jsonResponse(body: unknown, status: number = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

async function parseJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

export interface WorkerDependencies {
  lookupMx?: MxLookupFn;
}

export function createHandler(deps: WorkerDependencies = {}) {
  return async function handleRequest(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/health') {
      return jsonResponse({ status: 'ok', service: 'burnguard-edge' });
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const auth = await authenticateRequest(request, env);
    if (!auth.ok) {
      return jsonResponse({ error: auth.error }, auth.status);
    }

    const salt = env.LOG_SALT || 'burnguard-default-salt';

    if (url.pathname === '/v1/check-signup') {
      const body = await parseJsonBody<CheckSignupRequest>(request);
      if (!body || typeof body.email !== 'string') {
        return jsonResponse({ error: 'Missing required string field: email' }, 400);
      }

      const clientIp = body.ip || request.headers.get('CF-Connecting-IP') || undefined;
      const result = await evaluateSignup(
        env.BG_KV,
        auth.project,
        { email: body.email, ip: clientIp, dryRun: body.dryRun },
        salt,
        deps.lookupMx
      );

      if (!body.dryRun) {
        const estSavedUsd = result.allowed ? 0 : auth.project.trialValueUsd;
        ctx.waitUntil(
          Promise.all([
            incrementMonthlyQuota(env.BG_KV, auth.project.projectId),
            persistCheckLog(env, {
              projectId: auth.project.projectId,
              eventType: 'signup',
              verdict: result.allowed ? 'allow' : 'block',
              reason: result.reason,
              rawIdentifier: result.canonicalEmail || body.email,
              domain: result.domain,
              estSavedUsd,
              latencyMs: result.latencyMs,
            }),
          ])
        );
      }

      return jsonResponse(result);
    }

    if (url.pathname === '/v1/check-budget') {
      const body = await parseJsonBody<CheckBudgetRequest>(request);
      if (!body || typeof body.userId !== 'string' || !body.userId.trim()) {
        return jsonResponse({ error: 'Missing required string field: userId' }, 400);
      }
      if (typeof body.model !== 'string' || !body.model.trim()) {
        return jsonResponse({ error: 'Missing required string field: model' }, 400);
      }

      const result = await evaluateBudget(env.BG_KV, auth.project, body);
      const estSavedUsd = result.allowed ? 0 : result.estimatedCostUsd;

      ctx.waitUntil(
        Promise.all([
          incrementMonthlyQuota(env.BG_KV, auth.project.projectId),
          persistCheckLog(env, {
            projectId: auth.project.projectId,
            eventType: 'budget',
            verdict: result.allowed ? 'allow' : 'block',
            reason: result.reason,
            rawIdentifier: body.userId,
            model: body.model,
            costUsd: result.estimatedCostUsd,
            estSavedUsd,
            latencyMs: result.latencyMs,
          }),
        ])
      );

      return jsonResponse(result);
    }

    if (url.pathname === '/v1/report-usage') {
      const body = await parseJsonBody<ReportUsageRequest>(request);
      if (
        !body ||
        typeof body.userId !== 'string' ||
        typeof body.model !== 'string' ||
        typeof body.inputTokens !== 'number' ||
        typeof body.outputTokens !== 'number'
      ) {
        return jsonResponse(
          { error: 'Required fields: userId (string), model (string), inputTokens (number), outputTokens (number)' },
          400
        );
      }

      const result = await recordUsage(env.BG_KV, auth.project, body);

      ctx.waitUntil(
        persistCheckLog(env, {
          projectId: auth.project.projectId,
          eventType: 'usage',
          verdict: 'allow',
          reason: 'ok',
          rawIdentifier: body.userId,
          model: body.model,
          costUsd: result.costUsd,
          estSavedUsd: 0,
          latencyMs: result.latencyMs,
        })
      );

      return jsonResponse(result, 202);
    }

    return jsonResponse({ error: 'Not found' }, 404);
  };
}

export default {
  fetch: createHandler(),
};
