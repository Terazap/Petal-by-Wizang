import { ArrowRight } from "lucide-react";
import { Cta1 } from "@/components/ui/cta-1";
import { Faq6, type FaqItem } from "@/components/ui/faq-06";
import { Pricing1, type PricingPlan } from "@/components/ui/pricing-1";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { APP_URL } from "@/lib/config";

const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    title: "Free",
    description: "Try Petal on a side project with zero card required.",
    price: "$0",
    priceSuffix: "/month",
    features: [
      { text: "2,500 edge checks / month" },
      { text: "1 project" },
      { text: "Disposable email + Gmail alias + MX checks" },
      { text: "Per-user USD cap + burst rate limit" },
    ],
    buttonText: "Start Free",
    href: `${APP_URL}/sign-up`,
  },
  {
    id: "founding",
    title: "Founding Pass",
    description: "Lock in Pro limits for 12 months with a single payment.",
    price: "$49",
    priceSuffix: "one-time (First 25)",
    isPopular: true,
    features: [
      { text: "50,000 edge checks / month for 12 months" },
      { text: "Up to 5 projects" },
      { text: "All sign-up + budget rules" },
      { text: "Direct founder setup help via email/X" },
    ],
    buttonText: "$49 Pass",
    href: `${APP_URL}/billing?plan=founding`,
  },
  {
    id: "pro",
    title: "Pro",
    description: "For launched AI apps with active free-trial sign-ups.",
    price: "$19",
    priceSuffix: "/month",
    features: [
      { text: "50,000 edge checks / month" },
      { text: "5 projects" },
      { text: "Live blocked feed & Dollars Saved stats" },
      { text: "Priority email support" },
    ],
    buttonText: "$19/mo",
    href: `${APP_URL}/billing?plan=pro`,
  },
];

const PRICING_FAQS: FaqItem[] = [
  {
    id: "scale-plan",
    question: "Need higher limits like Scale ($49/month)?",
    answer:
      "Scale includes 250,000 edge checks/month, unlimited projects, custom thresholds per project, and priority onboarding directly inside the Petal billing console.",
  },
  {
    id: "dodo-tax",
    question: "How does checkout & invoicing work?",
    answer:
      "All checkouts, global tax/VAT compliance, and receipts are handled automatically via Dodo Payments. Cancel subscriptions anytime.",
  },
  {
    id: "hardening",
    question: "What is included in Done-For-You Hardening ($299)?",
    answer:
      "We wire Petal sign-up validation, per-user USD token caps, and emergency freeze thresholds directly into your Next.js AI app in 48 hours.",
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <Badge
          variant="outline"
          className="border-primary/40 bg-primary/10 text-primary font-mono text-xs tracking-wider uppercase"
        >
          Simple, Predictable Pricing
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Pay less than <span className="text-primary">one drained API key.</span>
        </h1>
        <p className="text-lg text-zinc-400">
          Global tax-handled checkouts powered by Dodo Payments. Cancel anytime.
        </p>
      </div>

      <Pricing1 plans={PRICING_PLANS} />

      <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-2 md:px-6">
        <Card className="rounded-none border-white/10 bg-[#141418]">
          <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-semibold text-white">Scale — $49/month</h2>
              <p className="mt-2 text-sm text-zinc-400">
                For high-volume SaaS apps and multi-product teams needing 250,000 edge
                checks/month and unlimited projects.
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="w-fit rounded-none border-white/20 hover:bg-white/10"
            >
              <a href={`${APP_URL}/billing?plan=scale`}>
                Choose Scale <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-none border-white/10 bg-[#141418]">
          <CardContent className="flex h-full flex-col justify-between gap-4 p-6">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Need Done-For-You Hardening ($299)?
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                We wire Petal, token caps, and rate limits directly into your Next.js AI app
                in 48 hours.
              </p>
            </div>
            <Button
              asChild
              className="bg-primary text-primary-foreground hover:bg-primary/90 w-fit rounded-none font-semibold"
            >
              <a href={`${APP_URL}/billing?plan=setup`}>
                Request Setup <ArrowRight className="ml-2 size-4" />
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Faq6
        badge="Billing FAQ"
        title="Pricing details"
        faqs={PRICING_FAQS}
      />

      <div className="flex justify-center">
        <Cta1
          title="Start protecting your free tier today"
          description="2,500 monthly edge checks free forever, zero card required."
          buttonText="Get Free API Key"
          buttonLink={`${APP_URL}/sign-up`}
          buttonIcon={<ArrowRight className="size-4" />}
        />
      </div>
    </div>
  );
}
