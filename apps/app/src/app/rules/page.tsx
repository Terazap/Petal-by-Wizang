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
        <>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-white">Rules</h1>
            <p className="text-sm text-zinc-400">
              Choose which sign-ups and AI requests {activeProject.name} should block.
            </p>
          </div>
          <RulesClient
            project={activeProject}
            kvSyncConfigured={envStatus.cloudflareKv}
          />
        </>
      )}
    </ProtectedDashboard>
  );
}
