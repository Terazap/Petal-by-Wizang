import { Lock } from "lucide-react";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAdminSummary } from "@/lib/db";

interface PageProps {
  searchParams: Promise<{ projectId?: string }>;
}

export default async function AdminPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  return (
    <ProtectedDashboard projectId={sp.projectId}>
      {async ({ isAdmin }) => {
        if (!isAdmin) {
          return (
            <div className="rounded-xl bg-card p-6">
              <div className="flex items-center gap-2 text-base font-medium text-white">
                <Lock className="size-4 text-zinc-400" />
                Restricted
              </div>
              <p className="mt-1.5 text-sm text-zinc-400">
                This page is restricted to admin accounts.
              </p>
            </div>
          );
        }

        const summary = await getAdminSummary();

        return (
          <>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white">Admin</h1>
              <p className="text-sm text-zinc-400">
                Users, active projects, estimated MRR, and monthly usage.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col gap-3 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Total users</span>
                <p className="font-mono text-2xl font-semibold text-white">
                  {summary.totalUsers}
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Projects / active keys</span>
                <p className="font-mono text-2xl font-semibold text-white">
                  {summary.totalProjects} / {summary.activeKeys}
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Est. subscription MRR</span>
                <p className="text-primary font-mono text-2xl font-semibold">
                  ${summary.estimatedMrr}
                </p>
              </div>

              <div className="flex flex-col gap-3 rounded-xl bg-sidebar/90 p-4">
                <span className="text-xs text-zinc-400">Monthly saved</span>
                <p className="font-mono text-2xl font-semibold text-white">
                  ${summary.monthSavedUsd.toFixed(2)}
                </p>
                <p className="text-xs text-zinc-500">
                  {summary.monthChecks.toLocaleString()} checks
                </p>
              </div>
            </div>

            <div className="space-y-4 rounded-xl bg-card p-5">
              <h2 className="font-medium text-white">Active projects (7d)</h2>
              <div className="overflow-x-auto rounded-xl border border-white/8 bg-sidebar/70">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/8 hover:bg-transparent">
                      <TableHead className="text-zinc-400">Project</TableHead>
                      <TableHead className="text-zinc-400">Owner</TableHead>
                      <TableHead className="text-zinc-400">Plan</TableHead>
                      <TableHead className="text-right text-zinc-400">7d events</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.recentProjects.map((p) => (
                      <TableRow key={p.id} className="border-white/8">
                        <TableCell className="font-medium text-white">{p.name}</TableCell>
                        <TableCell className="font-mono text-xs text-zinc-400">
                          {p.email}
                        </TableCell>
                        <TableCell className="font-mono text-xs uppercase text-zinc-300">
                          {p.plan}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-zinc-200">
                          {p.recentEvents}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </>
        );
      }}
    </ProtectedDashboard>
  );
}
