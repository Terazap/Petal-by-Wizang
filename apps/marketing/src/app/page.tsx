import { ArrowRight } from "lucide-react";
import { CodeQuickstart } from "@/components/code-quickstart";
import { LiveTester } from "@/components/live-tester";
import { PetalWidgetsSection } from "@/components/petal-widgets";
import { RoiCalculator } from "@/components/roi-calculator";
import { Cta1 } from "@/components/ui/cta-1";
import { Faq6, type FaqItem } from "@/components/ui/faq-06";
import Features4 from "@/components/ui/feature-4";
import Hero39 from "@/components/ui/hero-39";
import Integrations2 from "@/components/ui/integrations-2";
import { Pricing1, type PricingPlan } from "@/components/ui/pricing-1";
import Bento2 from "@/components/watermelon/bento-02";
import AnimatedBento from "@/components/watermelon/templates/landing-01/landing/animated-bento";
import Features from "@/components/watermelon/templates/landing-01/landing/features";
import Stats from "@/components/watermelon/templates/landing-01/landing/stats";
import { APP_URL } from "@/lib/config";

const LANDING_PLANS: PricingPlan[] = [
  {
    id: "free",
    title: "Free",
    description: "Try Petal on a side project with zero card required.",
    price: "$0",
    priceSuffix: "/month",
    features: [
      { text: "2,500 edge checks / month" },
      { text: "1 project + 110K+ burner list" },
      { text: "Gmail +alias & MX validation" },
      { text: "Per-user USD cap + burst rate limit" },
    ],
    buttonText: "$0",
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
      { text: "All sign-up + USD token budget rules" },
      { text: "Direct founder setup help via email/X" },
    ],
    buttonText: "$49",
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
      { text: "5 projects & custom thresholds" },
      { text: "Live blocked feed & Dollars Saved telemetry" },
      { text: "Priority email support" },
    ],
    buttonText: "$19",
    href: `${APP_URL}/billing?plan=pro`,
  },
];

const PETAL_FAQS: FaqItem[] = [
  {
    id: "faq-alias",
    question: "How does Petal stop users resetting free trials with Gmail tricks?",
    answer:
      "When someone signs up with john.doe+trial5@gmail.com, Petal strips dot variations and +tag suffixes at the edge, returning canonicalEmail johndoe@gmail.com and flagging repeat alias sign-ups in under 20ms.",
  },
  {
    id: "faq-keys",
    question: "Do I ever have to share my OpenAI, Anthropic, or Gemini API keys with Petal?",
    answer:
      "Never. Your LLM keys stay inside your own Next.js server or worker. You only send anonymous userId, model name, and estimated/actual token counts to /v1/check-budget and /v1/report-usage.",
  },
  {
    id: "faq-latency",
    question: "Does Petal add noticeable latency to sign-ups or AI chat routes?",
    answer:
      "Petal runs at the Cloudflare Workers edge with a sharded 110,000+ disposable domain index in Workers KV, keeping typical /v1/check-signup and /v1/check-budget checks under 20ms.",
  },
  {
    id: "faq-freeze",
    question: "What happens if bots find my free AI route overnight?",
    answer:
      "Per-user monthly dollar caps (like $0.15/user), prompt character caps, and per-minute burst rules stop runaway loops automatically—and you can toggle Free Tier Emergency Freeze in one click.",
  },
  {
    id: "faq-billing",
    question: "What is the Founding Pass vs. Pro?",
    answer:
      "Pro is $19/month for 50,000 edge checks/month and 5 projects. The Founding Pass gives early builders the exact same 50,000 checks/month and 5 projects for 12 full months for a single $49 one-time payment via Dodo Payments.",
  },
];

export default function HomePage() {
  return (
    <div className="dark min-h-screen overflow-x-clip bg-[#101010]">
      {/* Hero with live quick edge check bar */}
      <Hero39 />

      {/* Full interactive Live Sandbox */}
      <section id="sandbox" className="mx-auto max-w-4xl scroll-mt-24 px-4 pt-16 sm:px-6">
        <LiveTester />
      </section>

      {/* Edge Telemetry Stats */}
      <Stats />

      {/* Core Engine Features (landing-01 blueprint bento) */}
      <div id="features" className="scroll-mt-20">
        <Features />
      </div>

      {/* Bento 02 Interactive Edge Grid */}
      <Bento2 />

      {/* 3-Card Feature4 Visibility Breakdown */}
      <Features4 />

      {/* API Request Quota, Daily Protected Spend Graph & Notification Alerts */}
      <PetalWidgetsSection />

      {/* Interactive Guardrail Micro-Controls */}
      <AnimatedBento />

      {/* ROI Savings Calculator */}
      <section id="roi" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-20 sm:px-6">
        <RoiCalculator />
      </section>

      {/* 6-Line Code Quickstart */}
      <section className="mx-auto max-w-4xl space-y-6 px-4 pb-20 sm:px-6">
        <div className="space-y-2 text-center">
          <div className="text-primary font-mono text-xs font-bold tracking-widest uppercase">
            {"//"} 5-MINUTE SETUP
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Drop it in with 6 lines of code
          </h2>
          <p className="text-zinc-400">
            Works in Next.js App Router, Express, Hono, Cloudflare Workers, or plain curl.
          </p>
        </div>
        <CodeQuickstart />
      </section>

      {/* Developer Stack Integrations Grid */}
      <Integrations2 />

      {/* Pricing Section */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-primary mb-3 font-mono text-xs font-bold tracking-widest uppercase">
            {"//"} SIMPLE PRICING
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Pay less than one drained API key
          </h2>
        </div>
        <Pricing1 plans={LANDING_PLANS} />
      </section>

      {/* FAQ Section */}
      <div id="faq" className="scroll-mt-20 py-12">
        <Faq6
          badge="Developer FAQ"
          title={
            <>
              Questions, <span className="text-primary">answered</span>
            </>
          }
          faqs={PETAL_FAQS}
        />
      </div>

      {/* Bottom CTA */}
      <div className="mx-auto flex justify-center px-4">
        <Cta1
          title="Launching an AI app this week?"
          description="Start free with 2,500 edge checks/month, or grab a Founding Pass ($49 one-time for 12 months of Pro limits)."
          buttonText="Get Free API Key"
          buttonLink={`${APP_URL}/sign-up`}
          buttonIcon={<ArrowRight className="size-4" />}
        />
      </div>
    </div>
  );
}
