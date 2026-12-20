"use client";

import { type CSSProperties, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import posthog from "posthog-js";
import {
  Activity,
  ChevronsUpDown,
  CreditCard,
  ExternalLink,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  Lock,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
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

interface NavEntry {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

function SidebarNavLink({
  item,
  active,
  projectId,
}: {
  item: NavEntry;
  active: boolean;
  projectId: string;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const Icon = item.icon;
  const target = `${item.href}?projectId=${encodeURIComponent(projectId)}`;

  return (
    <SidebarMenuButton asChild className="h-auto p-0">
      <Link
        href={target}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          if (isMobile) setOpenMobile(false);
        }}
        className={cn(
          "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm tracking-tight transition-colors",
          active
            ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
            : "text-zinc-400 hover:bg-sidebar-accent/60 hover:text-zinc-100",
        )}
      >
        <Icon className="size-4 shrink-0" />
        <span>{item.label}</span>
      </Link>
    </SidebarMenuButton>
  );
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

  const workspaceItems: NavEntry[] = [
    { href: "/", label: "Overview", icon: LayoutDashboard },
    { href: "/logs", label: "Activity", icon: Activity },
    { href: "/rules", label: "Rules", icon: SlidersHorizontal },
    { href: "/keys", label: "API Keys", icon: KeyRound },
  ];

  const accountItems: NavEntry[] = [
    { href: "/billing", label: "Billing", icon: CreditCard },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Lock }] : []),
  ];

  const allItems = [...workspaceItems, ...accountItems];
  const currentPage =
    allItems.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? allItems[0];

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
        if (posthog.__loaded) {
          posthog.capture("project_created", { plan: user.plan });
        }
      } catch {
        // Ignore analytics errors
      }

      setDialogOpen(false);
      setNewName("");
      router.push(`${pathname}?projectId=${encodeURIComponent(data.project.id)}`);
      router.refresh();
    } catch {
      setCreateError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <SidebarProvider
      open
      className="h-svh overflow-hidden bg-sidebar no-scrollbar"
      style={{ "--sidebar-width": "16.5rem" } as CSSProperties}
    >
      <Sidebar className="h-full border-none bg-sidebar">
        <SidebarHeader className="flex-row items-center justify-between gap-2 px-4 pt-6 pb-0">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/brand/petal-mark.svg"
              alt="Petal"
              width={23}
              height={28}
              className="h-6 w-auto"
              priority
            />
            <span className="text-lg font-semibold tracking-tight text-white">Petal</span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="mt-7 gap-6 px-4">
          <SidebarGroup className="p-0">
            <SidebarGroupLabel className="mb-1.5 h-auto px-3 py-1 text-xs font-medium text-zinc-500">
              Workspace
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {workspaceItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarNavLink
                      item={item}
                      projectId={activeProject.id}
                      active={
                        item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                      }
                    />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="p-0">
            <SidebarGroupLabel className="mb-1.5 h-auto px-3 py-1 text-xs font-medium text-zinc-500">
              Account
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {accountItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarNavLink
                      item={item}
                      projectId={activeProject.id}
                      active={pathname.startsWith(item.href)}
                    />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-4 px-4 pb-5">
          <div className="space-y-2.5 rounded-xl border border-white/8 bg-card p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Monthly checks</span>
              <span className="font-mono font-medium text-zinc-100">{usedPct}%</span>
            </div>
            <Progress value={usedPct} className="h-1.5 bg-white/10" />
            <p className="text-[11px] text-zinc-400">
              {usage.checks_count.toLocaleString()} of {limit.toLocaleString()} used
            </p>
            {nearQuota && (
              <Link
                href={`/billing?projectId=${encodeURIComponent(activeProject.id)}`}
                className="text-primary block text-xs font-medium hover:underline"
              >
                Upgrade plan
              </Link>
            )}
          </div>

          <SidebarMenu className="gap-1">
            <SidebarMenuItem>
              <SidebarMenuButton asChild className="h-auto p-0">
                <a
                  href={`${marketingUrl}/docs`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:bg-sidebar-accent/60 hover:text-zinc-100"
                >
                  <ExternalLink className="size-4 shrink-0" />
                  <span>Docs</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
                {clerkEnabled && <UserButton />}
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-sm font-medium text-zinc-100">
                    {user.email.split("@")[0]}
                  </p>
                  <p className="truncate text-xs text-zinc-500">{user.email}</p>
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <main className="flex-1 overflow-hidden md:bg-sidebar md:p-2">
        <div className="flex h-full flex-col overflow-hidden bg-background md:rounded-xl md:border md:border-white/8">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/8 bg-background/95 px-4 backdrop-blur-sm md:h-16 md:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger className="size-9 md:hidden [&_svg]:size-5!" />
              <nav className="hidden items-center gap-2 text-sm text-zinc-500 md:flex">
                <span>Petal</span>
                <span className="text-white/15">|</span>
                <span className="truncate max-w-44 text-zinc-400">{activeProject.name}</span>
                <span className="text-white/15">|</span>
                <span className="font-medium text-zinc-100">{currentPage.label}</span>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              {activeProject.rules_json.emergencyFreezeFreeTier && (
                <span className="hidden items-center gap-1.5 text-xs font-medium text-red-400 sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-red-400" />
                  Free tier paused
                </span>
              )}

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="secondary"
                      className="h-9 max-w-52 justify-between gap-2 rounded-lg border border-white/10 bg-card px-3 text-xs font-medium text-zinc-100 hover:bg-card-hover md:w-52"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FolderKanban className="size-3.5 shrink-0 text-zinc-400" />
                        <span className="truncate">{activeProject.name}</span>
                      </span>
                      <ChevronsUpDown className="size-3.5 shrink-0 text-zinc-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-56 border-white/12 bg-popover text-zinc-100"
                  >
                    <DropdownMenuRadioGroup
                      value={activeProject.id}
                      onValueChange={handleProjectSwitch}
                    >
                      {projects.map((p) => (
                        <DropdownMenuRadioItem
                          key={p.id}
                          value={p.id}
                          className="cursor-pointer text-xs text-zinc-300 data-[state=checked]:font-medium data-[state=checked]:text-white"
                        >
                          {p.name}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs font-medium text-primary hover:bg-white/5"
                      >
                        <Plus className="size-3.5" />
                        New project
                      </button>
                    </DialogTrigger>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DialogContent className="border-white/12 bg-popover text-white">
                  <form onSubmit={handleCreateProject}>
                    <DialogHeader>
                      <DialogTitle>Create project</DialogTitle>
                      <DialogDescription className="text-zinc-400">
                        Each project has its own API keys, rules, and activity logs (
                        {projects.length}/{planMeta.maxProjects} used on {planMeta.label}).
                      </DialogDescription>
                    </DialogHeader>
                    <div className="my-4 space-y-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="proj-name">Project name</Label>
                        <Input
                          id="proj-name"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          placeholder="e.g. AI Writer"
                          required
                          className="border-white/15 bg-black/40"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="trial-val">Average cost per free user ($ USD)</Label>
                        <Input
                          id="trial-val"
                          type="number"
                          step="0.05"
                          min="0"
                          value={trialValue}
                          onChange={(e) => setTrialValue(e.target.value)}
                          className="border-white/15 bg-black/40 font-mono"
                        />
                      </div>
                      {createError && <p className="text-xs text-red-400">{createError}</p>}
                    </div>
                    <DialogFooter>
                      <Button
                        type="submit"
                        disabled={creating}
                        className="bg-primary text-primary-foreground font-semibold hover:bg-primary/90"
                      >
                        {creating ? "Creating..." : "Create project"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-4 md:gap-10 md:p-8">
              {children}
            </div>

            <footer className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-4 border-t border-white/8 px-4 py-6 text-xs text-zinc-500 md:px-8">
              <div className="flex flex-wrap items-center gap-3">
                <Image
                  src="/brand/petal-wordmark-dark.png"
                  alt="Petal by Wizang"
                  width={1106}
                  height={386}
                  className="h-6 w-auto"
                />
                <span>© 2026 Petal by Wizang. All rights reserved.</span>
              </div>
              <div className="flex items-center gap-4">
                <a href="mailto:ideopark.help@gmail.com" className="hover:text-zinc-300">
                  Support
                </a>
                <a href={`${marketingUrl}/docs`} className="hover:text-zinc-300">
                  Docs
                </a>
                <a href={`${marketingUrl}/pricing`} className="hover:text-zinc-300">
                  Pricing
                </a>
              </div>
            </footer>
          </div>
        </div>
      </main>
    </SidebarProvider>
  );
}
