import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SetupChecklist } from "@/components/setup-checklist";
import { isClerkConfigured } from "@/lib/auth";
import { loadDashboardContext } from "@/lib/dashboard-data";
import type { AppUser, MonthlyUsageRecord, ProjectRecord } from "@/lib/types";
import type { EnvHealthStatus } from "@/lib/dashboard-data";

export interface ReadyDashboardContext {
  user: AppUser;
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  usage: MonthlyUsageRecord;
  isAdmin: boolean;
  envStatus: EnvHealthStatus;
}

export async function ProtectedDashboard({
  projectId,
  children,
}: {
  projectId?: string;
  children: (ctx: ReadyDashboardContext) => React.ReactNode | Promise<React.ReactNode>;
}) {
  const res = await loadDashboardContext(projectId);

  if (res.kind === "needs_setup") {
    return <SetupChecklist envStatus={res.envStatus} />;
  }

  if (res.kind === "unauthenticated") {
    redirect("/sign-in");
  }

  const content = await children({
    user: res.user,
    projects: res.projects,
    activeProject: res.activeProject,
    usage: res.usage,
    isAdmin: res.isAdmin,
    envStatus: res.envStatus,
  });

  return (
    <AppShell
      user={res.user}
      projects={res.projects}
      activeProject={res.activeProject}
      usage={res.usage}
      isAdmin={res.isAdmin}
      clerkEnabled={isClerkConfigured()}
    >
      {content}
    </AppShell>
  );
}
