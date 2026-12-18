import { ProtectedDashboard } from "@/components/protected-dashboard";
import { RulesClient } from "@/components/rules-client";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function RulesPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {({ activeProject, envStatus }) => (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Edge Rules ({activeProject.name})
            </h1>
            <p className="text-sm text-zinc-400">
              Changes persist in Neon Postgres and push immediately to Cloudflare Workers KV.
            </p>
          </div>
          <RulesClient
            project={activeProject}
            kvSyncConfigured={envStatus.cloudflareKv}
          />
        </div>
      )}
    </ProtectedDashboard>
  );
}
