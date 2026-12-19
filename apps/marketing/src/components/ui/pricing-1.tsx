"use client";

import { MdCheckCircle } from "react-icons/md";
import Button1 from "@/components/button-1";
import Button10 from "@/components/button-10";
import { cn } from "@/lib/utils";

export interface PricingFeature {
  text: string;
}

export interface PricingPlan {
  id: string;
  title: string;
  description: string;
  price: string;
  priceSuffix?: string;
  features: PricingFeature[];
  buttonText: string;
  href?: string;
  isPopular?: boolean;
}

export interface Pricing1Props {
  plans: PricingPlan[];
  className?: string;
}

export function Pricing1({ plans, className }: Pricing1Props) {
  return (
    <div className={cn("mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 md:py-6", className)}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-2xl border p-6 sm:p-8",
              plan.isPopular
                ? "border-primary/40 bg-[#141418]"
                : "border-white/10 bg-[#101014]",
            )}
          >
            <div className="mb-6">
              <h3 className="mb-2 text-2xl font-semibold tracking-tight text-white">
                {plan.title}
              </h3>
              <p className="min-h-[40px] text-sm text-zinc-400">{plan.description}</p>
            </div>

            <div className="mb-6 flex items-baseline gap-2">
              <span className="text-5xl font-semibold tracking-tight text-white">
                {plan.price}
              </span>
              {plan.priceSuffix && (
                <span className="text-sm font-medium text-zinc-400">{plan.priceSuffix}</span>
              )}
            </div>

            <div className="mb-6 h-px w-full bg-white/10" />

            <ul className="mb-8 flex-1 space-y-3.5">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <MdCheckCircle className="text-primary mt-0.5 size-4 shrink-0" />
                  <span className="text-sm text-zinc-300">{feature.text}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto">
              {plan.isPopular ? (
                <Button10
                  label={plan.buttonText}
                  href={plan.href}
                  size="lg"
                  className="h-11 w-full rounded-xl text-sm font-semibold"
                />
              ) : (
                <Button1
                  asChild={Boolean(plan.href)}
                  variant="outline"
                  size="lg"
                  className="h-11 w-full rounded-xl border-white/15 bg-black/40 text-sm text-white hover:bg-white/10"
                >
                  {plan.href ? <a href={plan.href}>{plan.buttonText}</a> : plan.buttonText}
                </Button1>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
