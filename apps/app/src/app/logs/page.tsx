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
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {activeProject.name} Logs
              </h1>
              <p className="text-sm text-zinc-400">
                Inspect sign-up blocks, +alias hits, USD cap rejections, and edge latencies.
              </p>
            </div>
            <LogsClient projectId={activeProject.id} initialLogs={logs} />
          </div>
        );
      }}
    </ProtectedDashboard>
  );
}
