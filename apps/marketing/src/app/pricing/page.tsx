import { ArrowRight } from "lucide-react";
import Button1 from "@/components/button-1";
import Button10 from "@/components/button-10";
import { Cta1 } from "@/components/ui/cta-1";
import { Faq6, type FaqItem } from "@/components/ui/faq-06";
import { Pricing1, type PricingPlan } from "@/components/ui/pricing-1";
import { Card, CardContent } from "@/components/ui/card";
import { APP_URL } from "@/lib/config";

const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    title: "Free",
    description: "Try Petal on a side project with no card required.",
    price: "$0",
    priceSuffix: "/month",
    features: [
      { text: "2,500 checks / month" },
      { text: "1 project" },
      { text: "Disposable email, alias, and mail server checks" },
      { text: "Per-user AI spend cap and burst limit" },
    ],
    buttonText: "Start free",
    href: `${APP_URL}/sign-up`,
  },
  {
    id: "founding",
    title: "Founding Pass",
    description: "Pro limits for 12 full months with one payment.",
    price: "$49",
    priceSuffix: "one-time",
    isPopular: true,
    features: [
      { text: "50,000 checks / month for 12 months" },
      { text: "Up to 5 projects" },
      { text: "All sign-up and AI spend rules" },
      { text: "Direct setup support by email" },
    ],
    buttonText: "Get Founding Pass",
    href: `${APP_URL}/billing?plan=founding`,
  },
  {
    id: "pro",
    title: "Pro",
    description: "For launched AI apps with steady free-tier sign-ups.",
    price: "$19",
    priceSuffix: "/month",
    features: [
      { text: "50,000 checks / month" },
      { text: "Up to 5 projects" },
      { text: "Blocked request log and savings summary" },
      { text: "Email support" },
    ],
    buttonText: "Start Pro",
    href: `${APP_URL}/billing?plan=pro`,
  },
];

const PRICING_FAQS: FaqItem[] = [
  {
    id: "scale-plan",
    question: "Need higher limits like Scale ($49/month)?",
    answer:
      "Scale includes 250,000 checks/month, unlimited projects, custom thresholds per project, and priority setup help.",
  },
  {
    id: "tax-invoicing",
    question: "How do taxes and invoices work?",
    answer:
      "Taxes and receipts are handled automatically at checkout. You can cancel recurring plans anytime from your billing page.",
  },
  {
    id: "setup-service",
    question: "What is included in done-for-you setup ($299)?",
    answer:
      "We wire sign-up checks, per-user AI dollar caps, and pause rules into your app within 48 hours.",
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          Simple pricing
        </h1>
        <p className="text-base text-zinc-400 sm:text-lg">
          Costs less than one drained API key. Taxes and receipts handled automatically at
          checkout.
        </p>
      </div>

      <Pricing1 plans={PRICING_PLANS} />

      <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 md:grid-cols-2">
        <Card className="rounded-2xl border-white/10 bg-[#141418]">
          <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
            <div>
              <h2 className="text-xl font-semibold text-white">Scale — $49/month</h2>
              <p className="mt-2 text-sm text-zinc-400">
                For growing apps and teams running multiple projects that need 250,000 monthly
                checks and unlimited projects.
              </p>
            </div>
            <Button10
              label="Choose Scale"
              href={`${APP_URL}/billing?plan=scale`}
              className="h-10 w-fit rounded-xl px-5"
            />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-white/10 bg-[#141418]">
          <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
            <div>
              <h2 className="text-xl font-semibold text-white">Done-for-you setup — $299</h2>
              <p className="mt-2 text-sm text-zinc-400">
                We wire sign-up checks, per-user AI dollar caps, and rate limits directly into
                your app in 48 hours.
              </p>
            </div>
            <Button1 asChild className="h-10 w-fit rounded-xl px-5">
              <a href={`${APP_URL}/billing?plan=setup`}>
                Request setup
                <ArrowRight className="ml-1.5 size-4" />
              </a>
            </Button1>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 sm:px-6">
        <Faq6
          title="Billing details"
          subtitle="Everything to know about plans, upgrades, and cancellation."
          faqs={PRICING_FAQS}
        />
      </div>

      <div className="flex justify-center">
        <Cta1
          title="Start protecting your free tier today"
          description="2,500 checks free every month. No card required."
          buttonText="Get free API key"
          buttonLink={`${APP_URL}/sign-up`}
          buttonIcon={<ArrowRight className="size-4" />}
        />
      </div>
    </div>
  );
}
