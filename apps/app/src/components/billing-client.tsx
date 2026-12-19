"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Check, CheckCircle2, CreditCard, Loader2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const currentMeta = PLAN_DEFINITIONS[currentPlan];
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
      if (posthog.__loaded) {
        posthog.capture("checkout_started", { plan });
      }
    } catch {
      // Ignore analytics errors
    }

    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start checkout. Please try again.");
        return;
      }
      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      }
    } catch {
      setError("Network error starting checkout. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <div className="space-y-8">
      {checkoutSuccess && (
        <div className="border-primary/35 bg-primary/10 text-primary flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium">
          <CheckCircle2 className="size-4 shrink-0" />
          Payment received. Your plan will update automatically in a moment.
        </div>
      )}

      {!dodoConfigured && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          Checkout is currently unavailable. Please try again later.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <CreditCard className="size-4 text-zinc-400" />
          <h2 className="font-medium text-white">Current plan</h2>
        </div>

        <div className="rounded-xl bg-sidebar/90 p-1 pb-3">
          <div className="space-y-4 rounded-lg bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <p className="text-lg font-semibold text-white">{currentMeta.label}</p>
                <span className="text-sm text-zinc-400">
                  {currentMeta.priceLabel} {currentMeta.periodLabel}
                </span>
              </div>
              <span className="font-mono text-xs text-zinc-400">
                {checksCount.toLocaleString()} / {monthlyLimit.toLocaleString()} checks ({usedPct}%)
              </span>
            </div>
            <Progress value={usedPct} className="h-2 bg-white/10" />
          </div>
          <p className="px-4 pt-2.5 text-xs text-zinc-400">
            Up to {currentMeta.maxProjects} project{currentMeta.maxProjects === 1 ? "" : "s"}{" "}
            included on your current plan.
          </p>
        </div>
      </div>

      <div className="border-t border-white/8" />

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="size-4 text-zinc-400" />
          <h2 className="font-medium text-white">Plans</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => {
            const isCurrent = p.id === currentPlan;
            const isHighlighted = highlightedPlan === p.id || p.id === "founding";
            const upgradeOption = p.id === "free" ? null : (p.id as CheckoutPlanOption);

            return (
              <div
                key={p.id}
                className={`flex flex-col rounded-xl border p-5 ${
                  isHighlighted
                    ? "border-primary/40 bg-card"
                    : "border-white/8 bg-sidebar/70"
                }`}
              >
                <div className="mb-4">
                  <h3 className="text-base font-semibold text-white">{p.label}</h3>
                  <p className="mt-1 min-h-10 text-xs text-zinc-400">{p.description}</p>
                </div>

                <div className="mb-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-semibold text-white">
                    {p.priceLabel}
                  </span>
                  <span className="text-xs text-zinc-400">{p.periodLabel}</span>
                </div>

                <ul className="mb-5 flex-1 space-y-2 text-xs text-zinc-300">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="text-primary mt-0.5 size-3.5 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {upgradeOption ? (
                  <Button
                    type="button"
                    disabled={isCurrent || loadingPlan === upgradeOption || !dodoConfigured}
                    onClick={() => void startCheckout(upgradeOption)}
                    className={
                      isHighlighted
                        ? "bg-primary text-primary-foreground h-9 w-full font-semibold hover:bg-primary/90"
                        : "h-9 w-full border border-white/12 bg-background text-white hover:bg-card-hover"
                    }
                  >
                    {loadingPlan === upgradeOption && (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    )}
                    {isCurrent ? "Current plan" : `Choose ${p.label}`}
                  </Button>
                ) : (
                  <Button
                    disabled
                    variant="outline"
                    className="h-9 w-full border-white/10 text-xs"
                  >
                    {isCurrent ? "Current plan" : "Default plan"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-card p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-medium text-white">
            Done-for-you setup ($299 one-time)
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            We add sign-up checks, per-user spend caps, and rate limits to your app within 48
            hours.
          </p>
        </div>
        <Button
          type="button"
          disabled={loadingPlan === "setup" || !dodoConfigured}
          onClick={() => void startCheckout("setup")}
          variant="outline"
          className="h-9 shrink-0 border-white/15 bg-background px-4 text-xs hover:bg-card-hover"
        >
          {loadingPlan === "setup" ? "Starting..." : "Book setup"}
        </Button>
      </div>
    </div>
  );
}
