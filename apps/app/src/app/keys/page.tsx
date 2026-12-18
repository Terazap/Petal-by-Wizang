import { KeysClient } from "@/components/keys-client";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import { listProjectKeys } from "@/lib/db";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function KeysPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {async ({ activeProject }) => {
        const keys = await listProjectKeys(activeProject.id);
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">API Keys</h1>
              <p className="text-sm text-zinc-400">
                Issue and revoke Bearer project keys synced straight to the Cloudflare edge.
              </p>
            </div>
            <KeysClient
              projectId={activeProject.id}
              projectName={activeProject.name}
              initialKeys={keys}
            />
          </div>
        );
      }}
    </ProtectedDashboard>
  );
}
