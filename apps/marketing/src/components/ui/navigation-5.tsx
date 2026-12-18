"use client";

import Link from "next/link";
import { ShieldCheck, Cpu, Layers, GitBranch, Terminal, Command, User, Menu, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { APP_URL } from "@/lib/config";

export function Navigation5() {
  return (
    <div className="relative w-full py-4">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 sm:px-6">
        {/* Floating Navbar Pill */}
        <div className="flex h-16 w-full max-w-5xl items-center justify-between gap-2 rounded-full border border-white/10 bg-[#141418]/90 pr-3 shadow-lg backdrop-blur-xl">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-2.5 pr-4 pl-4">
            <div className="text-primary flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
              <ShieldCheck className="size-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Petal
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:block">
            <NavigationMenu
              className={cn(
                "static",
                "[&>div:last-child]:inset-x-0 [&>div:last-child]:top-full [&>div:last-child]:w-full",
                "[&_[data-slot=navigation-menu-viewport]]:mx-auto [&_[data-slot=navigation-menu-viewport]]:mt-2 [&_[data-slot=navigation-menu-viewport]]:max-w-5xl [&_[data-slot=navigation-menu-viewport]]:ring-0",
                "[&_[data-slot=navigation-menu-viewport]]:rounded-[2rem] [&_[data-slot=navigation-menu-viewport]]:border [&_[data-slot=navigation-menu-viewport]]:border-white/10",
                "[&_[data-slot=navigation-menu-viewport]]:bg-[#141418] [&_[data-slot=navigation-menu-viewport]]:shadow-2xl",
                "[&_[data-slot=navigation-menu-viewport]]:transition-all [&_[data-slot=navigation-menu-viewport]]:duration-300 [&_[data-slot=navigation-menu-viewport]]:ease-in-out",
                "[&_[data-slot=navigation-menu-viewport]]:data-open:fade-in-0 [&_[data-slot=navigation-menu-viewport]]:data-closed:fade-out-0",
              )}
            >
              <NavigationMenuList className="gap-1">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      className="rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                      href="/#features"
                    >
                      Features
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      className="flex items-center gap-2 rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                      href="/docs"
                    >
                      Developers
                      <Badge
                        variant="secondary"
                        className="bg-primary/20 text-primary hover:bg-primary/25 h-4 rounded-full px-1.5 text-[10px]"
                      >
                        API
                      </Badge>
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuTrigger className="h-auto rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-all hover:bg-white/5 hover:text-white focus:bg-transparent data-[state=open]:bg-white/10">
                    Solutions
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="p-0">
                    <div className="grid w-4xl grid-cols-4 gap-6 divide-x divide-white/10 px-8 py-8">
                      <div className="flex flex-col px-2">
                        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                          <Cpu className="h-5 w-5 text-primary" />
                        </div>
                        <h4 className="mb-1 text-sm font-medium text-white">
                          Edge Shield
                        </h4>
                        <p className="mb-3 text-xs leading-relaxed text-zinc-400">
                          Block throwaway inboxes &amp; AI key drain in under 20ms.
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            asChild
                            variant="outline"
                            className="h-7 gap-1 rounded-full border-white/15 bg-transparent px-2.5 text-xs text-zinc-300 hover:bg-white/10"
                          >
                            <Link href="/#sandbox">
                              <Layers className="h-3 w-3" /> Sandbox
                            </Link>
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            className="h-7 gap-1 rounded-full border-white/15 bg-transparent px-2.5 text-xs text-zinc-300 hover:bg-white/10"
                          >
                            <Link href="/#widgets">
                              <GitBranch className="h-3 w-3" /> Quotas
                            </Link>
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            className="h-7 gap-1 rounded-full border-white/15 bg-transparent px-2.5 text-xs text-zinc-300 hover:bg-white/10"
                          >
                            <Link href="/docs">
                              <Terminal className="h-3 w-3" /> Docs
                            </Link>
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 pl-6">
                        <h4 className="mb-1 text-xs text-zinc-500 uppercase">
                          Protection
                        </h4>
                        <Link
                          href="/#sandbox"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Disposable Email Block
                        </Link>
                        <Link
                          href="/#features"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Gmail +Alias Stripper
                        </Link>
                        <Link
                          href="/#widgets"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Per-User USD Caps
                        </Link>
                        <Link
                          href="/#roi"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Savings Calculator
                        </Link>
                      </div>

                      <div className="flex flex-col gap-3 pl-6">
                        <h4 className="mb-1 text-xs text-zinc-500 uppercase">
                          Resources
                        </h4>
                        <Link
                          href="/docs"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          5-Min Quickstart
                        </Link>
                        <Link
                          href="/pricing"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Founding Pass
                        </Link>
                        <Link
                          href="/auth"
                          className="text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                        >
                          Auth Preview
                        </Link>
                      </div>

                      <div className="flex flex-col pl-6">
                        <h4 className="mb-3 text-xs text-zinc-500 uppercase">
                          Founding Pass
                        </h4>
                        <Link
                          href="/pricing"
                          className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-primary/30 bg-[#101010] p-5 transition-all hover:border-primary/60"
                        >
                          <div>
                            <Badge
                              variant="outline"
                              className="border-primary/50 text-primary mb-2.5 bg-primary/10"
                            >
                              First 25 Builders
                            </Badge>
                            <h4 className="mb-1.5 text-sm font-semibold text-white">
                              50,000 edge checks / mo
                            </h4>
                            <p className="text-xs text-zinc-400">
                              Lock in 12 months of Pro limits for $49 one-time.
                            </p>
                          </div>

                          <div className="text-primary mt-4 flex items-center text-xs font-semibold">
                            View Founding Pass
                            <ArrowUpRight className="ml-1 size-3.5 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        </Link>
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      className="rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                      href="/pricing"
                    >
                      Pricing
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      className="rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                      href="/#faq"
                    >
                      FAQ
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          {/* Action Icons Section */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 md:flex">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="rounded-full text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="Quickstart Docs"
              >
                <Link href="/docs">
                  <Command className="size-4.5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="rounded-full text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="Log in"
              >
                <a href={`${APP_URL}/sign-in`}>
                  <User className="size-4.5" />
                </a>
              </Button>
            </div>
            <Button
              asChild
              className="bg-primary text-primary-foreground hover:bg-primary/90 hidden rounded-full px-5 font-semibold md:inline-flex"
            >
              <a href={`${APP_URL}/sign-up`}>Get Free Key</a>
            </Button>

            {/* Mobile Menu Trigger */}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-zinc-300 hover:bg-white/5"
                    aria-label="Open navigation menu"
                  >
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="flex w-[300px] flex-col gap-6 border-white/10 bg-[#101010] p-6 text-white"
                >
                  <div className="flex items-center gap-2">
                    <div className="text-primary flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-primary/10">
                      <ShieldCheck className="size-4" />
                    </div>
                    <span className="text-lg font-bold text-white">Petal</span>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Link href="/#features" className="text-base font-medium text-white">
                      Features
                    </Link>
                    <div className="flex items-center justify-between">
                      <Link href="/docs" className="text-base font-medium text-white">
                        Developers
                      </Link>
                      <Badge variant="secondary" className="bg-primary/20 text-primary">
                        API
                      </Badge>
                    </div>

                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="solutions" className="border-none">
                        <AccordionTrigger className="justify-between py-0 text-base font-medium text-white hover:no-underline">
                          Solutions
                        </AccordionTrigger>
                        <AccordionContent className="mt-2 ml-2 flex flex-col gap-2.5 border-l border-white/15 pl-4 text-sm text-zinc-400">
                          <Link href="/#sandbox" className="hover:text-primary">
                            Live Edge Sandbox
                          </Link>
                          <Link href="/#widgets" className="hover:text-primary">
                            Quota &amp; Expense Widgets
                          </Link>
                          <Link href="/#roi" className="hover:text-primary">
                            ROI Calculator
                          </Link>
                          <Link href="/auth" className="hover:text-primary">
                            Auth Flow Preview
                          </Link>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>

                    <Link href="/pricing" className="text-base font-medium text-white">
                      Pricing
                    </Link>
                    <Link href="/#faq" className="text-base font-medium text-white">
                      FAQ
                    </Link>
                  </div>

                  <div className="mt-auto flex flex-col gap-2.5">
                    <Button asChild variant="outline" className="w-full rounded-full border-white/15">
                      <a href={`${APP_URL}/sign-in`}>Log in</a>
                    </Button>
                    <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-full font-semibold">
                      <a href={`${APP_URL}/sign-up`}>Get Free API Key</a>
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
