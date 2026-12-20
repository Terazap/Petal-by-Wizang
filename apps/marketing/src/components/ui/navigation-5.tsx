"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Command, Menu, User } from "lucide-react";
import Button1 from "@/components/button-1";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { APP_URL } from "@/lib/config";
import { cn } from "@/lib/utils";

export function Navigation5() {
  return (
    <div className="relative w-full py-3">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 sm:px-6">
        <div className="flex h-15 w-full max-w-5xl items-center justify-between gap-2 rounded-full border border-white/10 bg-[#141418]/90 pr-3 shadow-lg backdrop-blur-xl">
          <Link href="/" className="flex items-center gap-2.5 pr-4 pl-4">
            <Image
              src="/brand/petal-mark.svg"
              alt="Petal"
              width={24}
              height={30}
              className="h-6 w-auto"
              priority
            />
            <span className="text-lg font-semibold tracking-tight text-white">
              Petal
            </span>
          </Link>

          <div className="hidden lg:block">
            <NavigationMenu
              className={cn(
                "static",
                "[&>div:last-child]:inset-x-0 [&>div:last-child]:top-full [&>div:last-child]:w-full",
                "[&_[data-slot=navigation-menu-viewport]]:mx-auto [&_[data-slot=navigation-menu-viewport]]:mt-2 [&_[data-slot=navigation-menu-viewport]]:max-w-4xl [&_[data-slot=navigation-menu-viewport]]:ring-0",
                "[&_[data-slot=navigation-menu-viewport]]:rounded-3xl [&_[data-slot=navigation-menu-viewport]]:border [&_[data-slot=navigation-menu-viewport]]:border-white/10",
                "[&_[data-slot=navigation-menu-viewport]]:bg-[#141418] [&_[data-slot=navigation-menu-viewport]]:shadow-2xl",
              )}
            >
              <NavigationMenuList className="gap-1">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      className="rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
                      href="/#how-it-works"
                    >
                      How it works
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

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
                  <NavigationMenuTrigger className="h-auto rounded-full bg-transparent px-4 py-2 text-sm font-medium text-zinc-400 transition-all hover:bg-white/5 hover:text-white focus:bg-transparent data-[state=open]:bg-white/10">
                    Checks
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="p-0">
                    <div className="grid w-3xl grid-cols-3 gap-6 divide-x divide-white/10 px-7 py-7">
                      <div className="flex flex-col gap-2.5">
                        <h4 className="mb-1 text-xs font-medium text-zinc-500 uppercase">
                          Sign-ups
                        </h4>
                        <Link
                          href="/#sandbox"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Disposable emails
                        </Link>
                        <Link
                          href="/#features"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Gmail alias grouping
                        </Link>
                        <Link
                          href="/#features"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Mail server check
                        </Link>
                        <Link
                          href="/#roi"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Savings calculator
                        </Link>
                      </div>

                      <div className="flex flex-col gap-2.5 pl-6">
                        <h4 className="mb-1 text-xs font-medium text-zinc-500 uppercase">
                          AI usage
                        </h4>
                        <Link
                          href="/#widgets"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Per-user dollar caps
                        </Link>
                        <Link
                          href="/#widgets"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Request burst limits
                        </Link>
                        <Link
                          href="/docs"
                          className="text-sm text-zinc-300 transition-colors hover:text-white"
                        >
                          Quickstart docs
                        </Link>
                      </div>

                      <div className="flex flex-col pl-6">
                        <Link
                          href="/pricing"
                          className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#101010] p-5 transition-colors hover:border-primary/40"
                        >
                          <div>
                            <p className="text-xs font-medium text-zinc-400">
                              Founding Pass
                            </p>
                            <h4 className="mt-1.5 text-base font-semibold text-white">
                              $49 one-time
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                              50,000 checks/month for 12 months across up to 5 projects.
                            </p>
                          </div>

                          <div className="text-primary mt-4 flex items-center text-xs font-medium">
                            View pricing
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
                      href="/docs"
                    >
                      Docs
                    </Link>
                  </NavigationMenuLink>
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

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1 md:flex">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="rounded-full text-zinc-400 hover:bg-white/5 hover:text-white"
                aria-label="API Docs"
              >
                <Link href="/docs">
                  <Command className="size-4" />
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
                  <User className="size-4" />
                </a>
              </Button>
            </div>
            <Button1
              asChild
              className="hidden h-9 rounded-full px-5 text-sm md:inline-flex"
            >
              <a href={`${APP_URL}/sign-up`}>Get free key</a>
            </Button1>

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
                  <div className="flex items-center gap-2.5">
                    <Image
                      src="/brand/petal-mark.svg"
                      alt="Petal"
                      width={24}
                      height={30}
                      className="h-6 w-auto"
                    />
                    <span className="text-lg font-semibold text-white">Petal</span>
                  </div>

                  <div className="flex flex-col gap-4">
                    <Link href="/#how-it-works" className="text-base font-medium text-white">
                      How it works
                    </Link>
                    <Link href="/#features" className="text-base font-medium text-white">
                      Features
                    </Link>
                    <Link href="/docs" className="text-base font-medium text-white">
                      Docs
                    </Link>

                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="checks" className="border-none">
                        <AccordionTrigger className="justify-between py-0 text-base font-medium text-white hover:no-underline">
                          Checks
                        </AccordionTrigger>
                        <AccordionContent className="mt-2 ml-2 flex flex-col gap-2.5 border-l border-white/15 pl-4 text-sm text-zinc-400">
                          <Link href="/#sandbox" className="hover:text-primary">
                            Sign-up checker
                          </Link>
                          <Link href="/#widgets" className="hover:text-primary">
                            Dashboard preview
                          </Link>
                          <Link href="/#roi" className="hover:text-primary">
                            Savings calculator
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
                    <Button1 asChild variant="outline" className="w-full rounded-full border-white/15">
                      <a href={`${APP_URL}/sign-in`}>Log in</a>
                    </Button1>
                    <Button1 asChild className="w-full rounded-full">
                      <a href={`${APP_URL}/sign-up`}>Get free API key</a>
                    </Button1>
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
