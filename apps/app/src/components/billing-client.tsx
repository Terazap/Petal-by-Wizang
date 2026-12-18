"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Check, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PLAN_DEFINITIONS, type CheckoutPlanOption } from "@/lib/plans";
import type { PlanTier } from "@/lib/types";

interface BillingClientProps {
  currentPlan: PlanTier;
  checksCount: number;
  monthlyLimit: number;
  highlightedPlan?: string;
  checkoutSuccess?: boolean;
  dodoConfigured: boolean;
}

export function BillingClient({
  currentPlan,
  checksCount,
  monthlyLimit,
  highlightedPlan,
  checkoutSuccess,
  dodoConfigured,
}: BillingClientProps) {
  const [loadingPlan, setLoadingPlan] = useState<CheckoutPlanOption | null>(null);
  const [error, setError] = useState<string | null>(null);

  const usedPct = Math.min(100, Math.round((checksCount / Math.max(1, monthlyLimit)) * 100));
  const plans = [
    PLAN_DEFINITIONS.free,
    PLAN_DEFINITIONS.founding,
    PLAN_DEFINITIONS.pro,
    PLAN_DEFINITIONS.scale,
  ];

  async function startCheckout(plan: CheckoutPlanOption) {
    setLoadingPlan(plan);
    setError(null);

    try {
      posthog.capture("checkout_started", { plan });
    } catch {
      // Ignore
    }

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to start checkout.");
        return;
      }
      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch {
      setError("Network error initializing Dodo checkout.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="space-y-6">
      {checkoutSuccess && (
        <div className="border-primary/40 bg-primary/10 text-primary rounded-lg border px-4 py-3 text-sm font-medium">
          Payment received! Your Petal quota upgrades automatically via the Dodo webhook.
        </div>
      )}

      {!dodoConfigured && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          Dodo checkout keys (<code className="font-mono">DODO_PAYMENTS_API_KEY</code> &amp; product IDs) are not yet configured in <code className="font-mono">apps/app/.env.local</code>.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <Card className="border-white/10 bg-[#141418]">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg text-white">
              Current Plan: {PLAN_DEFINITIONS[currentPlan].label}
            </CardTitle>
            <CardDescription className="text-zinc-400">
              {checksCount.toLocaleString()} / {monthlyLimit.toLocaleString()} monthly edge checks used ({usedPct}%)
            </CardDescription>
          </div>
          <Badge className="bg-primary text-primary-foreground font-mono uppercase">
            {currentPlan}
          </Badge>
        </CardHeader>
        <CardContent>
          <Progress value={usedPct} className="h-2" />
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => {
          const isCurrent = p.id === currentPlan;
          const isHighlighted = highlightedPlan === p.id || p.id === "founding";
          const upgradeOption = p.id === "free" ? null : (p.id as CheckoutPlanOption);

          return (
            <Card
              key={p.id}
              className={`flex flex-col border ${
                isHighlighted
                  ? "border-primary/50 bg-[#151812]"
                  : "border-white/10 bg-[#141418]"
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base text-white">{p.label}</CardTitle>
                  {p.id === "founding" && (
                    <Badge className="bg-primary/20 text-primary gap-1 text-[10px]">
                      <Sparkles className="size-3" /> Popular
                    </Badge>
                  )}
                </div>
                <CardDescription className="min-h-10 text-xs text-zinc-400">
                  {p.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-4">
                <div className="flex items-baseline gap-1">
                  <span className="font-mono text-3xl font-bold text-white">{p.priceLabel}</span>
                  <span className="text-xs text-zinc-400">{p.periodLabel}</span>
                </div>
                <ul className="space-y-2 text-xs text-zinc-300">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                {upgradeOption ? (
                  <Button
                    type="button"
                    disabled={isCurrent || loadingPlan === upgradeOption}
                    onClick={() => void startCheckout(upgradeOption)}
                    className={
                      isHighlighted
                        ? "bg-primary text-primary-foreground w-full font-semibold"
                        : "w-full border border-white/15 bg-white/5 text-white hover:bg-white/10"
                    }
                  >
                    {loadingPlan === upgradeOption && (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    )}
                    {isCurrent ? "Current Plan" : `Choose ${p.label}`}
                  </Button>
                ) : (
                  <Button disabled variant="outline" className="w-full border-white/10">
                    {isCurrent ? "Current Plan" : "Default Tier"}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Card className="border-white/10 bg-[#141418]">
        <CardContent className="flex flex-col items-start justify-between gap-4 py-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-white">
              Done-For-You Hardening ($299 one-time)
            </h3>
            <p className="text-xs text-zinc-400">
              We wire Petal sign-up validation, USD token caps, and burst ceilings into your Next.js AI app within 48 hours.
            </p>
          </div>
          <Button
            type="button"
            disabled={loadingPlan === "setup"}
            onClick={() => void startCheckout("setup")}
            variant="outline"
            className="shrink-0 border-white/20 hover:bg-white/10"
          >
            {loadingPlan === "setup" ? "Starting..." : "Book 48h Setup"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
