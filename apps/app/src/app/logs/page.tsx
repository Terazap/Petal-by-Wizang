import { LogsClient } from "@/components/logs-client";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import { listProjectLogs } from "@/lib/db";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function LogsPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {async ({ activeProject }) => {
        const logs = await listProjectLogs(activeProject.id, { limit: 75 });
        return (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white">Activity</h1>
              <p className="text-sm text-zinc-400">
                Inspect sign-up checks, alias matches, spend-cap blocks, and usage events for{" "}
                {activeProject.name}.
              </p>
            </div>
            <LogsClient projectId={activeProject.id} initialLogs={logs} />
          </>
        );
      }}
    </ProtectedDashboard>
  );
}
