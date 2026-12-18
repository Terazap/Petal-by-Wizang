import { Lock } from "lucide-react";
import { ProtectedDashboard } from "@/components/protected-dashboard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
            <Card className="border-white/10 bg-[#141418]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg text-white">
                  <Lock className="size-4 text-zinc-400" /> Founder Admin Restricted
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Add your Clerk user ID or email to <code className="font-mono">ADMIN_CLERK_USER_IDS</code> / <code className="font-mono">ADMIN_EMAILS</code> in env to unlock founder metrics.
                </CardDescription>
              </CardHeader>
            </Card>
          );
        }

        const summary = await getAdminSummary();

        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Founder Admin Console
              </h1>
              <p className="text-sm text-zinc-400">
                Platform-wide users, active projects, MRR estimate, and live edge telemetry.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-zinc-400 uppercase">Total Users</CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-3xl font-bold text-white">
                  {summary.totalUsers}
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-zinc-400 uppercase">Active Projects / Keys</CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-3xl font-bold text-white">
                  {summary.totalProjects} / {summary.activeKeys}
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-zinc-400 uppercase">Est. Subscription MRR</CardTitle>
                </CardHeader>
                <CardContent className="text-primary font-mono text-3xl font-bold">
                  ${summary.estimatedMrr}
                </CardContent>
              </Card>

              <Card className="border-white/10 bg-[#141418]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs text-zinc-400 uppercase">Monthly Saved / Checks</CardTitle>
                </CardHeader>
                <CardContent className="font-mono text-2xl font-bold text-white">
                  ${summary.monthSavedUsd.toFixed(2)}{" "}
                  <span className="text-xs font-normal text-zinc-400">
                    ({summary.monthChecks.toLocaleString()} checks)
                  </span>
                </CardContent>
              </Card>
            </div>

            <Card className="border-white/10 bg-[#141418]">
              <CardHeader>
                <CardTitle className="text-base text-white">Active Workspaces (7d)</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10">
                      <TableHead className="text-zinc-400">Project</TableHead>
                      <TableHead className="text-zinc-400">Owner</TableHead>
                      <TableHead className="text-zinc-400">Plan</TableHead>
                      <TableHead className="text-right text-zinc-400">7d Events</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.recentProjects.map((p) => (
                      <TableRow key={p.id} className="border-white/10">
                        <TableCell className="font-medium text-white">{p.name}</TableCell>
                        <TableCell className="font-mono text-xs text-zinc-400">{p.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono text-[11px] uppercase">
                            {p.plan}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-zinc-200">
                          {p.recentEvents}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        );
      }}
    </ProtectedDashboard>
  );
}
