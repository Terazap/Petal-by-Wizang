import Link from "next/link";
import { Activity, DollarSign, Gauge, ShieldBan } from "lucide-react";
import { OverviewActions } from "@/components/overview-client";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listProjectLogs } from "@/lib/db";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function OverviewPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {async ({ activeProject, usage, user }) => {
        const recentLogs = await listProjectLogs(activeProject.id, { limit: 8 });
        const avgLatency =
          recentLogs.length > 0
            ? Math.round(
                recentLogs.reduce((acc, row) => acc + row.latency_ms, 0) /
                  recentLogs.length
              )
            : 12;

        const blockedSignups = recentLogs.filter(
          (r) => r.event_type === "signup" && r.verdict === "block"
        ).length;

        const workerUrl =
          process.env.NEXT_PUBLIC_WORKER_URL ||
          "https://burnguard-edge.ideopark-help.workers.dev";

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {activeProject.name} Overview
              </h1>
              <p className="text-sm text-zinc-400">
                Real-time edge savings, blocked fake sign-ups, and latency metrics.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-zinc-400 uppercase">
                    Est. Money Saved
                  </CardTitle>
                  <DollarSign className="text-primary size-4" />
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-3xl font-bold text-white">
                    ${usage.est_saved_usd.toFixed(2)}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    This month across workspace
                  </p>
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-zinc-400 uppercase">
                    Blocked Requests
                  </CardTitle>
                  <ShieldBan className="size-4 text-rose-400" />
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-3xl font-bold text-white">
                    {usage.blocked_count.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    {blockedSignups} recent signup block{blockedSignups === 1 ? "" : "s"}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-zinc-400 uppercase">
                    Monthly Checks
                  </CardTitle>
                  <Activity className="size-4 text-sky-400" />
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-3xl font-bold text-white">
                    {usage.checks_count.toLocaleString()}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    of {user.monthly_check_limit.toLocaleString()} plan quota
                  </p>
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-zinc-400 uppercase">
                    Avg Edge Latency
                  </CardTitle>
                  <Gauge className="text-primary size-4" />
                </CardHeader>
                <CardContent>
                  <div className="font-mono text-3xl font-bold text-white">
                    {avgLatency}ms
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">Cloudflare Worker KV</p>
                </CardContent>
              </Card>
            </div>

            <OverviewActions
              projectId={activeProject.id}
              projectName={activeProject.name}
              initialFreeze={activeProject.rules_json.emergencyFreezeFreeTier}
              workerUrl={workerUrl}
            />

            <Card className="border-white/10 bg-[#141418]">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base text-white">Recent Edge Events</CardTitle>
                <Link
                  href={`/logs?projectId=${encodeURIComponent(activeProject.id)}`}
                  className="text-primary text-xs font-medium hover:underline"
                >
                  Inspect all logs →
                </Link>
              </CardHeader>
              <CardContent>
                {recentLogs.length === 0 ? (
                  <p className="py-6 text-center text-sm text-zinc-400">
                    No events logged yet. Create a key in API Keys and send a test event above.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <Badge
                            variant={log.verdict === "block" ? "destructive" : "secondary"}
                            className="font-mono text-[10px] uppercase"
                          >
                            {log.verdict}
                          </Badge>
                          <span className="font-mono uppercase text-zinc-400">
                            {log.event_type}
                          </span>
                          <span className="font-mono text-white">{log.reason}</span>
                          {(log.domain || log.model) && (
                            <span className="font-mono text-zinc-500">
                              ({log.domain || log.model})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 font-mono text-zinc-400">
                          <span className="text-primary">+${log.est_saved_usd.toFixed(2)}</span>
                          <span>{log.latency_ms}ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
      }}
    </ProtectedDashboard>
  );
}
