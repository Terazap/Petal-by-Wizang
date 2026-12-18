"use client";

import { Card, CardContent } from "@/components/ui/card";

import {
  HiSignal,
  HiUsers,
  HiChartBar,
  HiArrowTrendingUp,
  HiClock,
  HiExclamationTriangle,
} from "react-icons/hi2";

export default function Features4() {
  return (
    <section className="flex w-full flex-col items-center justify-center px-6 py-16">
      <h2 className="text-foreground text-center text-4xl font-semibold tracking-tight md:text-5xl">
        Stop free-trial bleed, ship faster
      </h2>

      <p className="text-muted-foreground mt-4 max-w-2xl text-center">
        Inspect sign-up quality, block disposable &amp; +alias bots, and enforce
        per-user USD AI limits in one edge call.
      </p>

      <div className="mt-12 grid w-full max-w-6xl items-stretch gap-6 md:grid-cols-3">
        <Card className="bg-muted/40 flex h-full flex-col rounded-[40px] p-0">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="text-center">
              <h3 className="text-foreground text-2xl font-semibold">
                Blocked abuse stream
              </h3>
              <p className="text-muted-foreground text-md/6">
                Catch throwaway inbox waves and automated trial farm spikes in
                real time at the Cloudflare edge.
              </p>
            </div>

            <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl  p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1 text-sm">
                  <HiSignal className="text-primary h-4 w-4" />
                  Blocked sign-ups
                </span>
                <span className="text-primary text-xs">● edge live</span>
              </div>

              <div className="flex items-end justify-between">
                <div className="text-foreground text-4xl font-semibold">
                  1,842
                </div>
                <div className="text-primary text-sm">-$644 saved</div>
              </div>

              <div className="flex h-24 items-end gap-2">
                {[40, 60, 35, 80, 55, 90, 70].map((h, i) => (
                  <div
                    key={i}
                    className="bg-primary/80 w-full rounded-md"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-muted-foreground flex items-center gap-1 text-xs">
                    <HiClock className="h-3 w-3" />
                    Latency
                  </div>
                  <div className="text-foreground text-lg font-medium">
                    11ms
                  </div>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <div className="text-muted-foreground flex items-center gap-1 text-xs">
                    <HiExclamationTriangle className="h-3 w-3" />
                    Abuse rate
                  </div>
                  <div className="text-destructive text-lg font-medium">
                    16.7%
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40 flex h-full flex-col rounded-4xl p-0">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="text-center">
              <h3 className="text-foreground text-2xl font-semibold">
                Why trials fail
              </h3>
              <p className="text-muted-foreground text-md/6">
                See exact reasons Petal blocks bad traffic—burner domains, Gmail
                dot/alias reuse, or missing MX.
              </p>
            </div>

            <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl  p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1 text-sm">
                  <HiUsers className="text-primary h-4 w-4" />
                  Block rules
                </span>
                <span className="text-muted-foreground text-xs">4 layers</span>
              </div>

              <div className="flex items-center justify-center">
                <div className="border-primary/20 relative flex h-28 w-28 items-center justify-center rounded-full border-8">
                  <div className="border-primary absolute h-full w-full rotate-45 rounded-full border-8 border-t-transparent" />
                  <span className="text-foreground text-xl font-semibold">
                    99%
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { name: "Disposable Domains", value: 48 },
                  { name: "Gmail +Alias / Dots", value: 34 },
                  { name: "IP & Prompt Burst", value: 18 },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">{item.name}</span>
                    <span className="text-foreground font-medium">
                      {item.value}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <div className="bg-primary h-2 flex-1 rounded-full" />
                <div className="bg-primary/60 h-2 flex-1 rounded-full" />
                <div className="bg-primary/30 h-2 flex-1 rounded-full" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-muted/40 flex h-full flex-col rounded-4xl p-0">
          <CardContent className="flex h-full flex-col gap-8 p-4">
            <div className="text-center">
              <h3 className="text-foreground text-2xl font-semibold">
                AI cost protection
              </h3>
              <p className="text-muted-foreground text-md/6">
                Enforce hard $0.15/user/mo trial budgets across OpenAI, Claude,
                Gemini, and Groq keys.
              </p>
            </div>

            <div className="bg-background dark:bg-background/60 flex min-h-[350px] flex-col justify-between rounded-4xl  p-4 shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.03),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04)] dark:shadow-[0px_3px_8px_-1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.04),0px_2px_4px_0px_rgba(0,0,0,0.04),inset_0px_2px_0px_0px_rgba(255,255,255,0.05)]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1 text-sm">
                  <HiChartBar className="text-primary h-4 w-4" />
                  Budget saved
                </span>
                <span className="text-primary border-primary/20 bg-primary/5 rounded-3xl border px-2 text-xs">
                  94% blocked
                </span>
              </div>

              <div className="text-foreground text-5xl font-semibold">$0.15</div>

              <div className="space-y-4">
                {[
                  { label: "GPT-4o-mini Cap", value: 92 },
                  { label: "Claude Haiku Cap", value: 78 },
                  { label: "Gemini Flash Cap", value: 84 },
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-muted-foreground flex justify-between text-xs">
                      <span>{item.label}</span>
                      <span>{item.value}%</span>
                    </div>
                    <div className="bg-muted h-2 w-full rounded-full">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-muted flex justify-between rounded-lg p-3 text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  <HiArrowTrendingUp className="h-4 w-4" />
                  Emergency Freeze
                </span>
                <span className="text-primary font-medium">Armed</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
