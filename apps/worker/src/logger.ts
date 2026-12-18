import { neon } from '@neondatabase/serverless';
import { sha256Hex } from './crypto.ts';
import type { Env } from './types.ts';

export interface LogEventInput {
  projectId: string;
  eventType: 'signup' | 'budget' | 'usage';
  verdict: 'allow' | 'block';
  reason: string;
  rawIdentifier: string;
  domain?: string;
  model?: string;
  costUsd?: number;
  estSavedUsd?: number;
  latencyMs: number;
}

export async function persistCheckLog(env: Env, event: LogEventInput): Promise<void> {
  if (!env.DATABASE_URL) {
    return;
  }

  try {
    const sql = neon(env.DATABASE_URL);
    const salt = env.LOG_SALT || 'burnguard-default-salt';
    const identifierHash = await sha256Hex(`${salt}:${event.projectId}:${event.rawIdentifier}`);
    const month = `${new Date().toISOString().slice(0, 7)}-01`;
    const blockedInc = event.verdict === 'block' ? 1 : 0;
    const savedUsd = event.estSavedUsd ?? 0;

    await sql`
      INSERT INTO check_logs (
        project_id, event_type, verdict, reason, identifier_hash,
        domain, model, cost_usd, est_saved_usd, latency_ms
      ) VALUES (
        ${event.projectId}, ${event.eventType}, ${event.verdict}, ${event.reason}, ${identifierHash},
        ${event.domain ?? null}, ${event.model ?? null}, ${event.costUsd ?? 0}, ${savedUsd}, ${event.latencyMs}
      )
    `;

    await sql`
      INSERT INTO monthly_usage (project_id, month, checks_count, blocked_count, est_saved_usd)
      VALUES (${event.projectId}, ${month}::date, 1, ${blockedInc}, ${savedUsd})
      ON CONFLICT (project_id, month)
      DO UPDATE SET
        checks_count = monthly_usage.checks_count + 1,
        blocked_count = monthly_usage.blocked_count + ${blockedInc},
        est_saved_usd = monthly_usage.est_saved_usd + ${savedUsd}
    `;
  } catch (err) {
    console.warn('Neon async log write failed (non-blocking):', err);
  }
}
