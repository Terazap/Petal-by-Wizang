"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

export function RoiCalculator() {
  const [monthlySignups, setMonthlySignups] = useState(1500);
  const [costPerFreeUser, setCostPerFreeUser] = useState(0.35);

  // Baseline estimate: roughly 1 in 6 free sign-ups are repeat trial attempts.
  const estimatedAbusers = Math.round(monthlySignups / 6);
  const monthlySaved = estimatedAbusers * costPerFreeUser;
  const annualSaved = monthlySaved * 12;

  function trackInteraction() {
    try {
      if (posthog.__loaded) {
        posthog.capture("roi_calculator_adjusted", {
          monthlySignups,
          costPerFreeUser,
        });
      }
    } catch {
      // Ignore analytics errors
    }
  }

  return (
    <Card className="rounded-2xl border-white/10 bg-[#141418]">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-white">
          What are fake free trials costing you?
        </CardTitle>
        <CardDescription className="text-zinc-400">
          Move the sliders to estimate what you save if 1 in 6 free sign-ups comes from a
          throwaway inbox or Gmail alias.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-8 md:grid-cols-2 md:items-center">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-200">Monthly free sign-ups</span>
              <span className="font-mono font-semibold text-white">
                {monthlySignups.toLocaleString()}
              </span>
            </div>
            <Slider
              value={[monthlySignups]}
              min={100}
              max={20000}
              step={100}
              onValueChange={([v]) => setMonthlySignups(v)}
              onValueCommit={trackInteraction}
              aria-label="Monthly free sign-ups"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-zinc-200">AI cost per free user</span>
              <span className="font-mono font-semibold text-white">
                ${costPerFreeUser.toFixed(2)}
              </span>
            </div>
            <Slider
              value={[Math.round(costPerFreeUser * 100)]}
              min={5}
              max={200}
              step={5}
              onValueChange={([v]) => setCostPerFreeUser(v / 100)}
              onValueCommit={trackInteraction}
              aria-label="AI cost per free user"
            />
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-white/10 bg-black/40 p-6">
          <div>
            <div className="text-xs font-medium text-zinc-400">
              Estimated monthly savings
            </div>
            <div className="mt-1 font-mono text-4xl font-semibold tracking-tight text-white">
              ${monthlySaved.toFixed(0)}
              <span className="text-base font-normal text-zinc-400">/mo</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 text-sm">
            <div>
              <div className="text-xs text-zinc-400">Repeat trials stopped</div>
              <div className="font-mono font-semibold text-zinc-100">
                {estimatedAbusers.toLocaleString()}/mo
              </div>
            </div>
            <div>
              <div className="text-xs text-zinc-400">Yearly savings</div>
              <div className="font-mono font-semibold text-zinc-100">
                ${annualSaved.toFixed(0)}/yr
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
