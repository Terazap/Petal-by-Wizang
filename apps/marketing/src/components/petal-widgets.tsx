"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Button1 from "@/components/button-1";
import Notification4 from "@/components/ui/notification-4";
import { ApiUsageWidget } from "@/components/ui/widget-1";
import {
  SalesBreakdownWidget,
  type SalesChannel,
  type SalesDataPoint,
} from "@/components/ui/widget-3";
import { APP_URL } from "@/lib/config";

const PETAL_EXPENSE_CHANNELS: SalesChannel[] = [
  { key: "food", label: "Disposable", color: "#a3ff12" },
  { key: "drink", label: "Alias", color: "#38bdf8" },
  { key: "grocery", label: "Rate burst", color: "#f97316" },
  { key: "shopping", label: "Invalid MX", color: "#f43f5e" },
];

const PETAL_EXPENSE_DATA: SalesDataPoint[] = [
  { day: "Mon", food: 42, drink: 26, grocery: 14, shopping: 12 },
  { day: "Tue", food: 35, drink: 19, grocery: 18, shopping: 9 },
  { day: "Wed", food: 61, drink: 34, grocery: 24, shopping: 18 },
  { day: "Thu", food: 38, drink: 22, grocery: 15, shopping: 11 },
  { day: "Fri", food: 29, drink: 17, grocery: 10, shopping: 8 },
  { day: "Sat", food: 48, drink: 28, grocery: 19, shopping: 14 },
  { day: "Sun", food: 44, drink: 25, grocery: 16, shopping: 12 },
];

export function PetalWidgetsSection() {
  const router = useRouter();
  const [showAlerts, setShowAlerts] = useState(true);

  return (
    <section
      id="widgets"
      className="relative scroll-mt-20 border-y border-white/10 bg-[#101010] py-20"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            What you see in your dashboard
          </h2>
          <p className="mt-3 text-sm text-zinc-400 sm:text-base">
            Sample project view showing monthly check usage, AI spend avoided, and recent blocks.
          </p>
        </div>

        <div className="grid items-start justify-items-center gap-6 lg:grid-cols-3">
          <ApiUsageWidget
            title="Monthly checks"
            progressLabel="Sample plan usage"
            usedLabel="Used"
            remainingLabel="Remaining"
            buttonText="Upgrade"
            defaultPlan="Pro"
            onAction={() => router.push("/pricing")}
          />

          <SalesBreakdownWidget
            title="AI spend avoided ($)"
            subtitle="Sample 7-day breakdown"
            actionLabel="Open app"
            data={PETAL_EXPENSE_DATA}
            channels={PETAL_EXPENSE_CHANNELS}
            onActionClick={() => {
              window.location.href = APP_URL;
            }}
          />

          {showAlerts ? (
            <Notification4
              title="Recent blocks"
              onDismiss={() => setShowAlerts(false)}
            />
          ) : (
            <div className="flex w-full max-w-sm flex-col items-center justify-center gap-3 rounded-3xl border border-white/10 bg-[#141418] p-8 text-center">
              <p className="text-sm text-zinc-400">Recent blocks hidden.</p>
              <Button1
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAlerts(true)}
                className="rounded-lg border-white/15 bg-black/40 text-white hover:bg-white/10"
              >
                Show recent blocks
              </Button1>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
