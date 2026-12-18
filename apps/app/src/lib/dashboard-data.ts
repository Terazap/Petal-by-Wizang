import { getOptionalSession, isClerkConfigured, isFounderAdmin } from "@/lib/auth";
import {
  ensureAppUser,
  getMonthlyUsageForUser,
  isDatabaseConfigured,
  listUserProjects,
} from "@/lib/db";
import { isDodoConfigured } from "@/lib/dodo";
import type { AppUser, MonthlyUsageRecord, ProjectRecord } from "@/lib/types";

export interface EnvHealthStatus {
  clerk: boolean;
  database: boolean;
  cloudflareKv: boolean;
  dodo: boolean;
}

export type DashboardLoadResult =
  | { kind: "needs_setup"; envStatus: EnvHealthStatus }
  | { kind: "unauthenticated" }
  | {
      kind: "ready";
      user: AppUser;
      projects: ProjectRecord[];
      activeProject: ProjectRecord;
      usage: MonthlyUsageRecord;
      isAdmin: boolean;
      envStatus: EnvHealthStatus;
    };

export function getEnvHealthStatus(): EnvHealthStatus {
  return {
    clerk: isClerkConfigured(),
    database: isDatabaseConfigured(),
    cloudflareKv: Boolean(
      process.env.CLOUDFLARE_ACCOUNT_ID &&
        process.env.CLOUDFLARE_KV_NAMESPACE_ID &&
        process.env.CLOUDFLARE_API_TOKEN
    ),
    dodo: isDodoConfigured(),
  };
}

export async function loadDashboardContext(
  requestedProjectId?: string
): Promise<DashboardLoadResult> {
  const envStatus = getEnvHealthStatus();
  if (!envStatus.clerk || !envStatus.database) {
    return { kind: "needs_setup", envStatus };
  }

  const session = await getOptionalSession();
  if (!session) {
    return { kind: "unauthenticated" };
  }

  const user = await ensureAppUser(session.clerkUserId, session.email);
  const projects = await listUserProjects(user.id);
  const activeProject =
    (requestedProjectId && projects.find((p) => p.id === requestedProjectId)) ||
    projects[0];

  const usage = await getMonthlyUsageForUser(user.id);
  const isAdmin = isFounderAdmin(session.clerkUserId, session.email);

  return {
    kind: "ready",
    user,
    projects,
    activeProject,
    usage,
    isAdmin,
    envStatus,
  };
}
