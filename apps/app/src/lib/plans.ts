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
    description: "Try Petal on a side project with no card required.",
    features: [
      "2,500 checks / month",
      "1 project",
      "Disposable email, alias, and mail server checks",
      "Per-user AI spend cap and rate limit",
    ],
  },
  founding: {
    id: "founding",
    label: "Founding Pass",
    priceLabel: "$49",
    periodLabel: "one-time (12 months)",
    monthlyCheckLimit: 50000,
    maxProjects: 5,
    description: "Pro limits for 12 full months with one payment.",
    features: [
      "50,000 checks / month for 12 months",
      "Up to 5 projects",
      "All sign-up and AI spend rules",
      "Direct setup support by email",
    ],
  },
  pro: {
    id: "pro",
    label: "Pro",
    priceLabel: "$19",
    periodLabel: "/month",
    monthlyCheckLimit: 50000,
    maxProjects: 5,
    description: "For launched AI apps with steady free-tier sign-ups.",
    features: [
      "50,000 checks / month",
      "Up to 5 projects",
      "Activity log and savings summary",
      "Email support",
    ],
  },
  scale: {
    id: "scale",
    label: "Scale",
    priceLabel: "$49",
    periodLabel: "/month",
    monthlyCheckLimit: 250000,
    maxProjects: 100,
    description: "For growing apps and teams running multiple projects.",
    features: [
      "250,000 checks / month",
      "Up to 100 projects",
      "Custom rule limits per project",
      "Priority email support",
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
