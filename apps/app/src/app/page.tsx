import Link from "next/link";
import { Activity, CreditCard, FolderKanban, ShieldCheck } from "lucide-react";
import { OverviewActions } from "@/components/overview-client";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import { listProjectLogs } from "@/lib/db";
import { PLAN_DEFINITIONS } from "@/lib/plans";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

const metaChipClassName =
  "flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-secondary px-3.5 text-xs text-zinc-300";

const EVENT_LABELS: Record<string, string> = {
  signup: "Sign-up",
  budget: "Budget",
  usage: "Usage",
};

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
                  recentLogs.length,
              )
            : 0;

        const blockedSignups = recentLogs.filter(
          (r) => r.event_type === "signup" && r.verdict === "block",
        ).length;

        const planMeta = PLAN_DEFINITIONS[user.plan];
        const workerUrl =
          process.env.NEXT_PUBLIC_WORKER_URL ||
          "https://burnguard-edge.ideopark-help.workers.dev";

        return (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
              <p className="text-sm text-zinc-400">
                Track savings, blocked requests, and recent activity for {activeProject.name}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className={`${metaChipClassName} font-medium text-white`}>
                <FolderKanban className="size-3.5 text-zinc-400" />
                {activeProject.name}
              </div>
              <div className={metaChipClassName}>
                <CreditCard className="size-3.5 text-zinc-400" />
                {planMeta.label}
              </div>
              <div className={metaChipClassName}>
                <Activity className="size-3.5 text-zinc-400" />
                {usage.checks_count.toLocaleString()} / {user.monthly_check_limit.toLocaleString()}{" "}
                checks
              </div>
            </div>

            <div className="border-t border-white/8" />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-4 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Estimated savings</span>
                <div>
                  <p className="font-mono text-2xl font-semibold text-white">
                    ${usage.est_saved_usd.toFixed(2)}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">This month</p>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Blocked requests</span>
                <div>
                  <p className="font-mono text-2xl font-semibold text-white">
                    {usage.blocked_count.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {blockedSignups} recent sign-up{blockedSignups === 1 ? "" : "s"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Checks used</span>
                <div>
                  <p className="font-mono text-2xl font-semibold text-white">
                    {usage.checks_count.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    of {user.monthly_check_limit.toLocaleString()} this month
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Avg response</span>
                <div>
                  <p className="font-mono text-2xl font-semibold text-white">
                    {recentLogs.length > 0 ? `${avgLatency}ms` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">Recent checks</p>
                </div>
              </div>
            </div>

            <OverviewActions
              projectId={activeProject.id}
              projectName={activeProject.name}
              initialFreeze={activeProject.rules_json.emergencyFreezeFreeTier}
              workerUrl={workerUrl}
            />

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-zinc-400" />
                  <h2 className="font-medium text-white">Recent activity</h2>
                </div>
                <Link
                  href={`/logs?projectId=${encodeURIComponent(activeProject.id)}`}
                  className="text-primary text-xs font-medium hover:underline"
                >
                  View all activity
                </Link>
              </div>

              {recentLogs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-zinc-400">
                  No checks recorded yet. Create a key in API Keys and run a test check above.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 transition-colors hover:bg-card-hover"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-3 text-xs">
                        <span
                          className={
                            log.verdict === "block"
                              ? "font-medium text-red-400"
                              : "text-primary font-medium"
                          }
                        >
                          {log.verdict === "block" ? "Blocked" : "Allowed"}
                        </span>
                        <span className="text-zinc-400">
                          {EVENT_LABELS[log.event_type] || log.event_type}
                        </span>
                        <span className="font-mono text-zinc-100">{log.reason}</span>
                        {(log.domain || log.model) && (
                          <span className="truncate font-mono text-zinc-500">
                            {log.domain || log.model}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 font-mono text-xs text-zinc-400">
                        <span className="text-primary">+${log.est_saved_usd.toFixed(2)}</span>
                        <span>{log.latency_ms}ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        );
      }}
    </ProtectedDashboard>
  );
}
