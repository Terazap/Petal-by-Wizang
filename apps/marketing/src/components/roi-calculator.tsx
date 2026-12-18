"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

export function RoiCalculator() {
  const [monthlySignups, setMonthlySignups] = useState(1500);
  const [costPerFreeUser, setCostPerFreeUser] = useState(0.35);

  // Industry baseline: ~1 in 6 (16.7%) free AI sign-ups are repeat trial abusers.
  const estimatedAbusers = Math.round(monthlySignups / 6);
  const monthlySaved = estimatedAbusers * costPerFreeUser;
  const annualSaved = monthlySaved * 12;

  function trackInteraction() {
    try {
      posthog.capture("roi_calculator_adjusted", {
        monthlySignups,
        costPerFreeUser,
      });
    } catch {
      // Ignore analytics errors
    }
  }

  return (
    <Card className="border-white/10 bg-[#101016]/90 shadow-xl shadow-black/40">
      <CardHeader>
        <CardTitle className="text-xl text-white">
          How much are fake free trials costing you?
        </CardTitle>
        <CardDescription className="text-zinc-400">
          If roughly 1 in 6 free sign-ups comes from throwaway emails or Gmail +aliases, here is
          what Petal saves you every month.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-8 md:grid-cols-2 md:items-center">
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Monthly free sign-ups</span>
              <span className="font-mono font-semibold">{monthlySignups.toLocaleString()}</span>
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
              <span className="font-medium">AI / API cost per free trial user</span>
              <span className="font-mono font-semibold">${costPerFreeUser.toFixed(2)}</span>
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

        <div className="rounded-xl border border-border bg-muted/40 p-6 space-y-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Estimated Monthly Money Saved
            </div>
            <div className="mt-1 font-mono text-4xl font-bold tracking-tight text-foreground">
              ${monthlySaved.toFixed(0)}
              <span className="text-base font-normal text-muted-foreground">/mo</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Fake trials blocked</div>
              <div className="font-mono font-semibold">{estimatedAbusers.toLocaleString()}/mo</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Yearly savings</div>
              <div className="font-mono font-semibold">${annualSaved.toFixed(0)}/yr</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
