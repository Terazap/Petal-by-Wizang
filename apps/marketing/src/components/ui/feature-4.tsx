"use client";

import { Card, CardContent } from "@/components/ui/card";
import { HiChartBar, HiClock, HiExclamationTriangle, HiSignal, HiUsers } from "react-icons/hi2";

export default function Features4() {
  return (
    <section className="flex w-full flex-col items-center justify-center px-4 py-16 sm:px-6">
      <h2 className="text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        Know what gets blocked and why
      </h2>

      <p className="mt-3 max-w-2xl text-center text-sm text-zinc-400 sm:text-base">
        Every check returns a plain reason so you can debug legit users quickly and block repeat
        abuse automatically.
      </p>

      <div className="mt-10 grid w-full max-w-6xl items-stretch gap-5 md:grid-cols-3">
        <Card className="flex h-full flex-col rounded-3xl border-white/10 bg-[#141418] p-0">
          <CardContent className="flex h-full flex-col gap-6 p-5">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white">Sign-up checks</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Stop throwaway email waves before accounts receive free credits.
              </p>
            </div>

            <div className="flex min-h-[320px] flex-col justify-between rounded-2xl border border-white/10 bg-[#101014] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <HiSignal className="text-primary size-4" />
                  Blocked sign-ups
                </span>
                <span className="text-xs text-zinc-500">Sample week</span>
              </div>

              <div className="flex items-end justify-between">
                <div className="text-4xl font-semibold text-white">1,842</div>
                <div className="text-primary text-sm">$644 saved</div>
              </div>

              <div className="flex h-24 items-end gap-2">
                {[40, 60, 35, 80, 55, 90, 70].map((h, i) => (
                  <div
                    key={i}
                    className="bg-primary/75 w-full rounded-md"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1 text-xs text-zinc-400">
                    <HiClock className="size-3.5" />
                    Response
                  </div>
                  <div className="text-lg font-medium text-white">11ms</div>
                </div>
                <div className="rounded-lg bg-white/[0.04] p-3">
                  <div className="flex items-center gap-1 text-xs text-zinc-400">
                    <HiExclamationTriangle className="size-3.5" />
                    Flagged
                  </div>
                  <div className="text-lg font-medium text-red-400">16.7%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="flex h-full flex-col rounded-3xl border-white/10 bg-[#141418] p-0">
          <CardContent className="flex h-full flex-col gap-6 p-5">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white">Clear block reasons</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                See whether a request hit a burner domain, a reused alias, or a missing mail server.
              </p>
            </div>

            <div className="flex min-h-[320px] flex-col justify-between rounded-2xl border border-white/10 bg-[#101014] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <HiUsers className="text-primary size-4" />
                  Top reasons
                </span>
                <span className="text-xs text-zinc-500">Sample split</span>
              </div>

              <div className="flex items-center justify-center">
                <div className="border-primary/20 relative flex h-24 w-24 items-center justify-center rounded-full border-8">
                  <div className="border-primary absolute h-full w-full rotate-45 rounded-full border-8 border-t-transparent" />
                  <span className="text-lg font-semibold text-white">3 rules</span>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { name: "Disposable domains", value: 48 },
                  { name: "Gmail dots and +aliases", value: 34 },
                  { name: "IP and request limits", value: 18 },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">{item.name}</span>
                    <span className="font-medium text-white">{item.value}%</span>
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

        <Card className="flex h-full flex-col rounded-3xl border-white/10 bg-[#141418] p-0">
          <CardContent className="flex h-full flex-col gap-6 p-5">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white">Per-user AI caps</h3>
              <p className="mt-1.5 text-sm text-zinc-400">
                Set monthly dollar limits for free users across OpenAI, Claude, Gemini, and Groq.
              </p>
            </div>

            <div className="flex min-h-[320px] flex-col justify-between rounded-2xl border border-white/10 bg-[#101014] p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <HiChartBar className="text-primary size-4" />
                  Default free cap
                </span>
                <span className="text-xs text-zinc-500">Per user / mo</span>
              </div>

              <div className="text-5xl font-semibold text-white">$0.15</div>

              <div className="space-y-4">
                {[
                  { label: "OpenAI limit", value: 92 },
                  { label: "Claude limit", value: 78 },
                  { label: "Gemini limit", value: 84 },
                ].map((item, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>{item.label}</span>
                      <span>{item.value}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/10">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between rounded-lg bg-white/[0.04] p-3 text-sm">
                <span className="text-zinc-400">Free tier pause</span>
                <span className="text-primary font-medium">One click</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
