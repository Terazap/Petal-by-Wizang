"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import posthog from "posthog-js";
import {
  Activity,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PLAN_DEFINITIONS } from "@/lib/plans";
import type { AppUser, MonthlyUsageRecord, ProjectRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AppShellProps {
  user: AppUser;
  projects: ProjectRecord[];
  activeProject: ProjectRecord;
  usage: MonthlyUsageRecord;
  isAdmin: boolean;
  clerkEnabled: boolean;
  children: React.ReactNode;
}

export function AppShell({
  user,
  projects,
  activeProject,
  usage,
  isAdmin,
  clerkEnabled,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [trialValue, setTrialValue] = useState("0.50");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const navItems = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/logs", label: "Live Logs", icon: Activity },
    { href: "/rules", label: "Edge Rules", icon: SlidersHorizontal },
    { href: "/keys", label: "API Keys", icon: KeyRound },
    { href: "/billing", label: "Billing", icon: CreditCard },
    ...(isAdmin ? [{ href: "/admin", label: "Founder Admin", icon: Lock }] : []),
  ];

  const limit = Math.max(1, user.monthly_check_limit);
  const usedPct = Math.min(100, Math.round((usage.checks_count / limit) * 100));
  const nearQuota = usedPct >= 80;
  const planMeta = PLAN_DEFINITIONS[user.plan];
  const marketingUrl =
    process.env.NEXT_PUBLIC_MARKETING_URL || "http://localhost:3000";

  function handleProjectSwitch(nextId: string) {
    router.push(`${pathname}?projectId=${encodeURIComponent(nextId)}`);
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setCreateError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          trialValueUsd: parseFloat(trialValue) || 0.5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || "Could not create project.");
        return;
      }

      try {
        posthog.capture("project_created", { plan: user.plan });
      } catch {
        // Ignore analytics error
      }

      setDialogOpen(false);
      setNewName("");
      router.push(`${pathname}?projectId=${encodeURIComponent(data.project.id)}`);
      router.refresh();
    } catch {
      setCreateError("Network error creating project.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#101010] text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#101010]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
                <ShieldCheck className="size-4" />
              </span>
              <span className="text-base font-bold text-white">Petal</span>
            </Link>

            <div className="hidden items-center gap-2 sm:flex">
              <span className="text-zinc-600">/</span>
              <Select value={activeProject.id} onValueChange={handleProjectSwitch}>
                <SelectTrigger className="h-9 w-48 border-white/15 bg-[#141418] text-xs font-medium text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-white/15 bg-[#141418] text-white">
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 gap-1.5 border-white/15 bg-white/5 text-xs hover:bg-white/10"
                  >
                    <Plus className="size-3.5" /> New Project
                  </Button>
                </DialogTrigger>
                <DialogContent className="border-white/15 bg-[#141418] text-white">
                  <form onSubmit={handleCreateProject}>
                    <DialogHeader>
                      <DialogTitle>Create Project Workspace</DialogTitle>
                      <DialogDescription className="text-zinc-400">
                        Each workspace has its own API keys, edge rules, and check logs ({projects.length}/{planMeta.maxProjects} used on {planMeta.label}).
                      </DialogDescription>
                    </DialogHeader>
                    <div className="my-4 space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="proj-name">Project Name</Label>
                        <Input
                          id="proj-name"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="e.g. AI Writer Staging"
                          required
                          className="border-white/15 bg-black/50"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="trial-val">Est. Cost Per Free Trial ($ USD)</Label>
                        <Input
                          id="trial-val"
                          type="number"
                          step="0.05"
                          min="0"
                          value={trialValue}
                          onChange={(e) => setTrialValue(e.target.value)}
                          className="border-white/15 bg-black/50 font-mono"
                        />
                      </div>
                      {createError && (
                        <p className="text-xs text-red-400">{createError}</p>
                      )}
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={creating} className="bg-primary text-primary-foreground">
                        {creating ? "Creating..." : "Create Workspace"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeProject.rules_json.emergencyFreezeFreeTier && (
              <Badge variant="destructive" className="gap-1 font-mono text-[11px]">
                <ShieldAlert className="size-3" /> FREEZE ON
              </Badge>
            )}
            <Badge
              variant="outline"
              className={cn(
                "hidden font-mono text-xs sm:inline-flex",
                nearQuota
                  ? "border-amber-500/50 bg-amber-500/10 text-amber-300"
                  : "border-white/15 text-zinc-300"
              )}
            >
              {usage.checks_count.toLocaleString()} / {limit.toLocaleString()} checks
            </Badge>
            <Badge className="bg-primary/15 text-primary border border-primary/30 font-mono text-xs">
              {planMeta.label}
            </Badge>
            {clerkEnabled && <UserButton />}
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="flex w-full shrink-0 flex-col justify-between gap-6 lg:w-56">
          <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              const target = `${item.href}?projectId=${encodeURIComponent(activeProject.id)}`;
              return (
                <Link
                  key={item.href}
                  href={target}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary/15 text-primary border border-primary/30"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden space-y-3 rounded-xl border border-white/10 bg-[#141418] p-4 lg:block">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Monthly Quota</span>
              <span className="font-mono font-semibold text-white">{usedPct}%</span>
            </div>
            <Progress value={usedPct} className="h-1.5" />
            <p className="text-[11px] text-zinc-400">
              {usage.checks_count.toLocaleString()} of {limit.toLocaleString()} edge checks used.
            </p>
            {nearQuota && (
              <Link
                href={`/billing?projectId=${encodeURIComponent(activeProject.id)}`}
                className="text-primary block text-xs font-semibold hover:underline"
              >
                Upgrade quota →
              </Link>
            )}
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <footer className="border-t border-white/10 py-5 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>© 2026 Petal by Wizang. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <a href={`${marketingUrl}/docs`} className="hover:text-zinc-300">
              Quickstart Docs
            </a>
            <a href={`${marketingUrl}/pricing`} className="hover:text-zinc-300">
              Plans
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
