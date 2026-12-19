"use client";

import * as React from "react";
import { FaChevronDown } from "react-icons/fa6";
import Button10 from "@/components/button-10";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";

export interface ApiUsagePlanSample {
  name: string;
  limit: string;
  used: string;
  remaining: string;
  percent: number;
}

export interface ApiUsageWidgetProps {
  title?: string;
  progressLabel?: string;
  usedLabel?: string;
  remainingLabel?: string;
  buttonText?: string;
  onAction?: () => void;
  actionHref?: string;
  plans?: ApiUsagePlanSample[];
  defaultPlan?: string;
}

const DEFAULT_PLANS: ApiUsagePlanSample[] = [
  {
    name: "Free",
    limit: "2,500",
    used: "1,120",
    remaining: "1,380",
    percent: 44.8,
  },
  {
    name: "Pro",
    limit: "50,000",
    used: "22,615",
    remaining: "27,385",
    percent: 45.23,
  },
  {
    name: "Scale",
    limit: "250,000",
    used: "84,300",
    remaining: "165,700",
    percent: 33.72,
  },
  {
    name: "Founding",
    limit: "50,000",
    used: "18,450",
    remaining: "31,550",
    percent: 36.9,
  },
];

export function ApiUsageWidget({
  title = "Monthly checks",
  progressLabel = "Sample plan usage",
  usedLabel = "Used",
  remainingLabel = "Remaining",
  buttonText = "Upgrade",
  onAction,
  actionHref,
  plans = DEFAULT_PLANS,
  defaultPlan = "Pro",
}: ApiUsageWidgetProps) {
  const [selectedName, setSelectedName] = React.useState(defaultPlan);
  const current = plans.find((p) => p.name === selectedName) ?? plans[0];

  return (
    <div className="flex w-full max-w-sm rounded-3xl border border-white/10 bg-[#141418] p-2">
      <Card className="w-full rounded-2xl border-white/5 bg-[#101014] ring-0">
        <CardContent className="space-y-4 px-5 py-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-zinc-400">{title}</h3>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 rounded-lg border-white/15 bg-black/50 px-3 text-xs font-medium text-zinc-100 hover:bg-white/10"
                >
                  {current.name}
                  <FaChevronDown className="size-3 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="rounded-xl border-white/15 bg-[#141418] text-white shadow-xl"
              >
                {plans.map((plan) => (
                  <DropdownMenuItem
                    key={plan.name}
                    onClick={() => setSelectedName(plan.name)}
                    className="cursor-pointer rounded-lg text-xs font-medium focus:bg-white/10 focus:text-white"
                  >
                    {plan.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="text-3xl font-semibold tracking-tight text-white tabular-nums">
            {current.limit}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-zinc-400">{progressLabel}</p>
            <Progress value={current.percent} className="h-2 w-full bg-white/10" />
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex flex-col leading-tight">
              <span className="text-zinc-400">{usedLabel}</span>
              <span className="mt-0.5 text-base font-semibold text-white tabular-nums">
                {current.used}
              </span>
            </div>
            <div className="flex flex-col items-end leading-tight">
              <span className="text-zinc-400">{remainingLabel}</span>
              <span className="mt-0.5 text-base font-semibold text-white tabular-nums">
                {current.remaining}
              </span>
            </div>
          </div>

          <div className="pt-1">
            <Button10
              label={buttonText}
              href={actionHref}
              onClick={onAction}
              size="lg"
              className="h-11 w-full rounded-xl text-sm font-semibold"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
