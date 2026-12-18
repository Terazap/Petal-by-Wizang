import type { PlanTier } from "@/lib/types";

export interface PlanDefinition {
  id: PlanTier;
  label: string;
  priceLabel: string;
  periodLabel: string;
  monthlyCheckLimit: number;
  maxProjects: number;
  description: string;
  features: string[];
}

export const PLAN_DEFINITIONS: Record<PlanTier, PlanDefinition> = {
  free: {
    id: "free",
    label: "Free",
    priceLabel: "$0",
    periodLabel: "/month",
    monthlyCheckLimit: 2500,
    maxProjects: 1,
    description: "Try Petal on a side project with zero card required.",
    features: [
      "2,500 edge checks / month",
      "1 project workspace",
      "110K+ burner inbox & +alias shield",
      "Per-user USD cap + burst rate limit",
    ],
  },
  founding: {
    id: "founding",
    label: "Founding Pass",
    priceLabel: "$49",
    periodLabel: "one-time (12 months)",
    monthlyCheckLimit: 50000,
    maxProjects: 5,
    description: "Pro limits locked in for 12 months with one single payment.",
    features: [
      "50,000 edge checks / month for 12 months",
      "Up to 5 projects",
      "All sign-up + USD token cap rules",
      "Direct founder setup support",
    ],
  },
  pro: {
    id: "pro",
    label: "Pro",
    priceLabel: "$19",
    periodLabel: "/month",
    monthlyCheckLimit: 50000,
    maxProjects: 5,
    description: "For launched AI apps with active free-trial sign-ups.",
    features: [
      "50,000 edge checks / month",
      "Up to 5 projects",
      "Live blocked feed & Dollars Saved telemetry",
      "Priority email support",
    ],
  },
  scale: {
    id: "scale",
    label: "Scale",
    priceLabel: "$49",
    periodLabel: "/month",
    monthlyCheckLimit: 250000,
    maxProjects: 100,
    description: "For high-volume SaaS apps and multi-product teams.",
    features: [
      "250,000 edge checks / month",
      "Unlimited projects",
      "Custom rule thresholds per project",
      "Priority onboarding & rule tuning",
    ],
  },
};

export type CheckoutPlanOption = "founding" | "pro" | "scale" | "setup";

export function normalizePlanTier(input: string | null | undefined): PlanTier {
  if (input === "pro" || input === "scale" || input === "founding") {
    return input;
  }
  return "free";
}
