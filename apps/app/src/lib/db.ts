import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { syncProjectKeyToKv } from "@/lib/cloudflare-kv";
import { PLAN_DEFINITIONS, normalizePlanTier } from "@/lib/plans";
import {
  DEFAULT_PROJECT_RULES,
  type ApiKeyRecord,
  type AppUser,
  type CheckLogRecord,
  type MonthlyUsageRecord,
  type PlanTier,
  type ProjectRecord,
  type ProjectRules,
} from "@/lib/types";

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL ?? "";
  return url.startsWith("postgres") && !url.includes("ep-example");
}

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(url);
}

export function normalizeRules(raw: unknown): ProjectRules {
  const obj = typeof raw === "object" && raw !== null ? (raw as Partial<ProjectRules>) : {};
  return {
    blockDisposable:
      typeof obj.blockDisposable === "boolean"
        ? obj.blockDisposable
        : DEFAULT_PROJECT_RULES.blockDisposable,
    normalizeAliases:
      typeof obj.normalizeAliases === "boolean"
        ? obj.normalizeAliases
        : DEFAULT_PROJECT_RULES.normalizeAliases,
    checkMx:
      typeof obj.checkMx === "boolean" ? obj.checkMx : DEFAULT_PROJECT_RULES.checkMx,
    maxSignupsPerIp24h:
      typeof obj.maxSignupsPerIp24h === "number" && obj.maxSignupsPerIp24h >= 1
        ? Math.floor(obj.maxSignupsPerIp24h)
        : DEFAULT_PROJECT_RULES.maxSignupsPerIp24h,
    maxSignupsPerCanonicalEmail:
      typeof obj.maxSignupsPerCanonicalEmail === "number" && obj.maxSignupsPerCanonicalEmail >= 1
        ? Math.floor(obj.maxSignupsPerCanonicalEmail)
        : DEFAULT_PROJECT_RULES.maxSignupsPerCanonicalEmail,
    freeMonthlyUsdCap:
      typeof obj.freeMonthlyUsdCap === "number" && obj.freeMonthlyUsdCap >= 0
        ? Number(obj.freeMonthlyUsdCap)
        : DEFAULT_PROJECT_RULES.freeMonthlyUsdCap,
    proMonthlyUsdCap:
      typeof obj.proMonthlyUsdCap === "number" && obj.proMonthlyUsdCap >= 0
        ? Number(obj.proMonthlyUsdCap)
        : DEFAULT_PROJECT_RULES.proMonthlyUsdCap,
    maxRequestsPerMinute:
      typeof obj.maxRequestsPerMinute === "number" && obj.maxRequestsPerMinute >= 1
        ? Math.floor(obj.maxRequestsPerMinute)
        : DEFAULT_PROJECT_RULES.maxRequestsPerMinute,
    maxPromptChars:
      typeof obj.maxPromptChars === "number" && obj.maxPromptChars >= 100
        ? Math.floor(obj.maxPromptChars)
        : DEFAULT_PROJECT_RULES.maxPromptChars,
    emergencyFreezeFreeTier:
      typeof obj.emergencyFreezeFreeTier === "boolean"
        ? obj.emergencyFreezeFreeTier
        : DEFAULT_PROJECT_RULES.emergencyFreezeFreeTier,
  };
}

function mapUserRow(row: Record<string, unknown>): AppUser {
  const plan = normalizePlanTier(String(row.plan ?? "free"));
  return {
    id: String(row.id),
    clerk_user_id: String(row.clerk_user_id),
    email: String(row.email),
    plan,
    dodo_customer_id: row.dodo_customer_id ? String(row.dodo_customer_id) : null,
    monthly_check_limit: Number(row.monthly_check_limit ?? PLAN_DEFINITIONS[plan].monthlyCheckLimit),
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

function mapProjectRow(row: Record<string, unknown>): ProjectRecord {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    trial_value_usd: Number(row.trial_value_usd ?? 0.5),
    rules_json: normalizeRules(row.rules_json),
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

function mapKeyRow(row: Record<string, unknown>): ApiKeyRecord {
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    name: String(row.name),
    key_prefix: String(row.key_prefix),
    key_hash: String(row.key_hash),
    status: row.status === "revoked" ? "revoked" : "active",
    last_used_at: row.last_used_at ? new Date(String(row.last_used_at)).toISOString() : null,
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

function mapLogRow(row: Record<string, unknown>): CheckLogRecord {
  const eventType =
    row.event_type === "budget" || row.event_type === "usage" ? row.event_type : "signup";
  return {
    id: String(row.id),
    project_id: String(row.project_id),
    event_type: eventType,
    verdict: row.verdict === "block" ? "block" : "allow",
    reason: String(row.reason),
    identifier_hash: String(row.identifier_hash),
    domain: row.domain ? String(row.domain) : null,
    model: row.model ? String(row.model) : null,
    cost_usd: Number(row.cost_usd ?? 0),
    est_saved_usd: Number(row.est_saved_usd ?? 0),
    latency_ms: Number(row.latency_ms ?? 0),
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

export async function ensureAppUser(clerkUserId: string, email: string): Promise<AppUser> {
  const sql = getSql();
  const safeEmail = email || `${clerkUserId}@users.petal`;

  const existing = await sql`
    SELECT * FROM users WHERE clerk_user_id = ${clerkUserId} LIMIT 1
  `;

  let user: AppUser;
  if (existing.length > 0) {
    user = mapUserRow(existing[0]);
    if (safeEmail && user.email !== safeEmail) {
      const updated = await sql`
        UPDATE users SET email = ${safeEmail} WHERE id = ${user.id} RETURNING *
      `;
      if (updated[0]) user = mapUserRow(updated[0]);
    }
  } else {
    const inserted = await sql`
      INSERT INTO users (clerk_user_id, email, plan, monthly_check_limit)
      VALUES (${clerkUserId}, ${safeEmail}, 'free', 2500)
      ON CONFLICT (clerk_user_id) DO UPDATE SET email = EXCLUDED.email
      RETURNING *
    `;
    user = mapUserRow(inserted[0]);
  }

  const projects = await sql`
    SELECT id FROM projects WHERE user_id = ${user.id} LIMIT 1
  `;

  if (projects.length === 0) {
    const defaultProjId = `proj_${crypto.randomBytes(6).toString("hex")}`;
    await sql`
      INSERT INTO projects (id, user_id, name, trial_value_usd, rules_json)
      VALUES (
        ${defaultProjId},
        ${user.id},
        'Production App',
        0.50,
        ${JSON.stringify(DEFAULT_PROJECT_RULES)}::jsonb
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  return user;
}

export async function listUserProjects(userId: string): Promise<ProjectRecord[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM projects WHERE user_id = ${userId} ORDER BY created_at ASC
  `;
  return rows.map(mapProjectRow);
}

export async function getProjectForUser(
  userId: string,
  projectId: string
): Promise<ProjectRecord | null> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM projects WHERE id = ${projectId} AND user_id = ${userId} LIMIT 1
  `;
  return rows[0] ? mapProjectRow(rows[0]) : null;
}

export async function createProjectForUser(
  user: AppUser,
  name: string,
  trialValueUsd = 0.5
): Promise<{ project: ProjectRecord } | { error: string }> {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length > 60) {
    return { error: "Project name must be between 1 and 60 characters." };
  }

  const existing = await listUserProjects(user.id);
  const maxAllowed = PLAN_DEFINITIONS[user.plan].maxProjects;
  if (existing.length >= maxAllowed) {
    return {
      error: `Your ${PLAN_DEFINITIONS[user.plan].label} plan supports up to ${maxAllowed} project${maxAllowed === 1 ? "" : "s"}. Upgrade in Billing to add more.`,
    };
  }

  const safeTrial = Number.isFinite(trialValueUsd) && trialValueUsd >= 0 ? trialValueUsd : 0.5;
  const projectId = `proj_${crypto.randomBytes(6).toString("hex")}`;
  const sql = getSql();
  const inserted = await sql`
    INSERT INTO projects (id, user_id, name, trial_value_usd, rules_json)
    VALUES (
      ${projectId},
      ${user.id},
      ${trimmed},
      ${safeTrial},
      ${JSON.stringify(DEFAULT_PROJECT_RULES)}::jsonb
    )
    RETURNING *
  `;

  return { project: mapProjectRow(inserted[0]) };
}

export async function listProjectKeys(projectId: string): Promise<ApiKeyRecord[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM api_keys WHERE project_id = ${projectId} ORDER BY created_at DESC
  `;
  return rows.map(mapKeyRow);
}

export async function createApiKeyForProject(
  user: AppUser,
  project: ProjectRecord,
  name: string,
  envMode: "live" | "test" = "live"
): Promise<{ key: ApiKeyRecord; rawKey: string; kvSynced: boolean }> {
  const safeName = name.trim().slice(0, 60) || "Default Key";
  const prefixTag = envMode === "test" ? "bg_test_" : "bg_live_";
  const rawSecret = crypto.randomBytes(20).toString("hex");
  const rawKey = `${prefixTag}${rawSecret}`;
  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
  const keyPrefix = `${prefixTag}${rawSecret.slice(0, 6)}`;

  const sql = getSql();
  const inserted = await sql`
    INSERT INTO api_keys (project_id, name, key_prefix, key_hash, status)
    VALUES (${project.id}, ${safeName}, ${keyPrefix}, ${keyHash}, 'active')
    RETURNING *
  `;
  const key = mapKeyRow(inserted[0]);

  const sync = await syncProjectKeyToKv(keyHash, {
    projectId: project.id,
    userId: user.id,
    status: "active",
    monthlyLimit: user.monthly_check_limit,
    trialValueUsd: project.trial_value_usd,
    rules: project.rules_json,
  });

  return { key, rawKey, kvSynced: sync.synced };
}

export async function revokeApiKeyForUser(
  user: AppUser,
  keyId: string
): Promise<{ revoked: boolean; kvSynced: boolean }> {
  const sql = getSql();
  const rows = await sql`
    UPDATE api_keys k
    SET status = 'revoked'
    FROM projects p
    WHERE k.id = ${keyId}::uuid
      AND k.project_id = p.id
      AND p.user_id = ${user.id}
    RETURNING k.*, p.trial_value_usd, p.rules_json
  `;

  if (rows.length === 0) {
    return { revoked: false, kvSynced: false };
  }

  const row = rows[0];
  const sync = await syncProjectKeyToKv(String(row.key_hash), {
    projectId: String(row.project_id),
    userId: user.id,
    status: "revoked",
    monthlyLimit: user.monthly_check_limit,
    trialValueUsd: Number(row.trial_value_usd ?? 0.5),
    rules: normalizeRules(row.rules_json),
  });

  return { revoked: true, kvSynced: sync.synced };
}

export async function syncAllKeysForProject(
  user: AppUser,
  project: ProjectRecord
): Promise<{ total: number; syncedCount: number }> {
  const keys = await listProjectKeys(project.id);
  const results = await Promise.all(
    keys.map((k) =>
      syncProjectKeyToKv(k.key_hash, {
        projectId: project.id,
        userId: user.id,
        status: k.status,
        monthlyLimit: user.monthly_check_limit,
        trialValueUsd: project.trial_value_usd,
        rules: project.rules_json,
      })
    )
  );
  return {
    total: keys.length,
    syncedCount: results.filter((r) => r.synced).length,
  };
}

export async function updateProjectConfig(
  user: AppUser,
  projectId: string,
  rules: ProjectRules,
  trialValueUsd?: number
): Promise<{ project: ProjectRecord; kvSyncedCount: number } | null> {
  const sql = getSql();
  const existing = await getProjectForUser(user.id, projectId);
  if (!existing) return null;

  const nextTrial =
    typeof trialValueUsd === "number" && Number.isFinite(trialValueUsd) && trialValueUsd >= 0
      ? Number(trialValueUsd.toFixed(4))
      : existing.trial_value_usd;

  const normalized = normalizeRules(rules);
  const updated = await sql`
    UPDATE projects
    SET rules_json = ${JSON.stringify(normalized)}::jsonb,
        trial_value_usd = ${nextTrial}
    WHERE id = ${projectId} AND user_id = ${user.id}
    RETURNING *
  `;
  const project = mapProjectRow(updated[0]);
  const sync = await syncAllKeysForProject(user, project);
  return { project, kvSyncedCount: sync.syncedCount };
}

export async function getMonthlyUsageForUser(
  userId: string,
  projectId?: string
): Promise<MonthlyUsageRecord> {
  const sql = getSql();
  const month = `${new Date().toISOString().slice(0, 7)}-01`;
  const rows = projectId
    ? await sql`
        SELECT
          m.project_id,
          m.month::text,
          m.checks_count,
          m.blocked_count,
          m.est_saved_usd
        FROM monthly_usage m
        JOIN projects p ON p.id = m.project_id
        WHERE p.user_id = ${userId} AND m.project_id = ${projectId} AND m.month = ${month}::date
        LIMIT 1
      `
    : await sql`
        SELECT
          COALESCE(SUM(m.checks_count), 0) AS checks_count,
          COALESCE(SUM(m.blocked_count), 0) AS blocked_count,
          COALESCE(SUM(m.est_saved_usd), 0) AS est_saved_usd
        FROM monthly_usage m
        JOIN projects p ON p.id = m.project_id
        WHERE p.user_id = ${userId} AND m.month = ${month}::date
      `;

  const r = rows[0] ?? {};
  return {
    project_id: projectId ?? "all",
    month,
    checks_count: Number(r.checks_count ?? 0),
    blocked_count: Number(r.blocked_count ?? 0),
    est_saved_usd: Number(r.est_saved_usd ?? 0),
  };
}

export async function listProjectLogs(
  projectId: string,
  options?: {
    eventType?: string;
    verdict?: string;
    search?: string;
    limit?: number;
  }
): Promise<CheckLogRecord[]> {
  const sql = getSql();
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const eventType =
    options?.eventType === "signup" ||
    options?.eventType === "budget" ||
    options?.eventType === "usage"
      ? options.eventType
      : null;
  const verdict =
    options?.verdict === "allow" || options?.verdict === "block" ? options.verdict : null;
  const search = options?.search?.trim() ? `%${options.search.trim().toLowerCase()}%` : null;

  const rows = await sql`
    SELECT *
    FROM check_logs
    WHERE project_id = ${projectId}
      AND (${eventType}::text IS NULL OR event_type = ${eventType})
      AND (${verdict}::text IS NULL OR verdict = ${verdict})
      AND (
        ${search}::text IS NULL
        OR LOWER(reason) LIKE ${search}
        OR LOWER(COALESCE(domain, '')) LIKE ${search}
        OR LOWER(COALESCE(model, '')) LIKE ${search}
        OR LOWER(identifier_hash) LIKE ${search}
      )
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;

  return rows.map(mapLogRow);
}

export async function applyPlanUpgrade(params: {
  clerkUserId?: string | null;
  email?: string | null;
  plan: PlanTier;
  dodoCustomerId?: string | null;
}): Promise<{ updated: boolean; syncedKeys: number }> {
  const sql = getSql();
  const limit = PLAN_DEFINITIONS[params.plan].monthlyCheckLimit;

  let rows: Record<string, unknown>[] = [];
  if (params.clerkUserId) {
    rows = await sql`
      UPDATE users
      SET plan = ${params.plan},
          monthly_check_limit = ${limit},
          dodo_customer_id = COALESCE(${params.dodoCustomerId ?? null}, dodo_customer_id)
      WHERE clerk_user_id = ${params.clerkUserId}
      RETURNING *
    `;
  }

  if (rows.length === 0 && params.email) {
    rows = await sql`
      UPDATE users
      SET plan = ${params.plan},
          monthly_check_limit = ${limit},
          dodo_customer_id = COALESCE(${params.dodoCustomerId ?? null}, dodo_customer_id)
      WHERE LOWER(email) = LOWER(${params.email})
      RETURNING *
    `;
  }

  if (rows.length === 0) {
    return { updated: false, syncedKeys: 0 };
  }

  const user = mapUserRow(rows[0]);
  const projects = await listUserProjects(user.id);
  let syncedKeys = 0;
  for (const proj of projects) {
    const res = await syncAllKeysForProject(user, proj);
    syncedKeys += res.syncedCount;
  }

  return { updated: true, syncedKeys };
}

export async function getAdminSummary() {
  const sql = getSql();
  const month = `${new Date().toISOString().slice(0, 7)}-01`;

  const [totalsRows, planBreakdown, recentProjects, recentLogs] = await Promise.all([
    sql`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS total_users,
        (SELECT COUNT(*) FROM projects)::int AS total_projects,
        (SELECT COUNT(*) FROM api_keys WHERE status = 'active')::int AS active_keys,
        (SELECT COALESCE(SUM(checks_count), 0) FROM monthly_usage WHERE month = ${month}::date)::int AS month_checks,
        (SELECT COALESCE(SUM(blocked_count), 0) FROM monthly_usage WHERE month = ${month}::date)::int AS month_blocked,
        (SELECT COALESCE(SUM(est_saved_usd), 0) FROM monthly_usage WHERE month = ${month}::date)::numeric AS month_saved_usd
    `,
    sql`
      SELECT plan, COUNT(*)::int AS count
      FROM users
      GROUP BY plan
      ORDER BY plan
    `,
    sql`
      SELECT p.id, p.name, u.email, u.plan, COUNT(l.id)::int AS recent_events
      FROM projects p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN check_logs l ON l.project_id = p.id AND l.created_at > NOW() - INTERVAL '7 days'
      GROUP BY p.id, p.name, u.email, u.plan
      ORDER BY recent_events DESC, p.created_at DESC
      LIMIT 15
    `,
    sql`
      SELECT l.*, p.name AS project_name
      FROM check_logs l
      JOIN projects p ON p.id = l.project_id
      ORDER BY l.created_at DESC
      LIMIT 20
    `,
  ]);

  const counts = totalsRows[0] ?? {};
  const plans = planBreakdown.map((r) => ({
    plan: normalizePlanTier(String(r.plan)),
    count: Number(r.count ?? 0),
  }));
  const estimatedMrr = plans.reduce((acc, row) => {
    if (row.plan === "pro") return acc + row.count * 19;
    if (row.plan === "scale") return acc + row.count * 49;
    return acc;
  }, 0);

  return {
    totalUsers: Number(counts.total_users ?? 0),
    totalProjects: Number(counts.total_projects ?? 0),
    activeKeys: Number(counts.active_keys ?? 0),
    monthChecks: Number(counts.month_checks ?? 0),
    monthBlocked: Number(counts.month_blocked ?? 0),
    monthSavedUsd: Number(counts.month_saved_usd ?? 0),
    estimatedMrr,
    plans,
    recentProjects: recentProjects.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      email: String(r.email),
      plan: normalizePlanTier(String(r.plan)),
      recentEvents: Number(r.recent_events ?? 0),
    })),
    recentLogs: recentLogs.map((r) => ({
      ...mapLogRow(r),
      projectName: String(r.project_name),
    })),
  };
}
