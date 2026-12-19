import { ArrowRight } from "lucide-react";
import { CodeQuickstart } from "@/components/code-quickstart";
import { LiveTester } from "@/components/live-tester";
import { PetalWidgetsSection } from "@/components/petal-widgets";
import { RoiCalculator } from "@/components/roi-calculator";
import { SetupStepper } from "@/components/setup-stepper";
import { Cta1 } from "@/components/ui/cta-1";
import { Faq6, type FaqItem } from "@/components/ui/faq-06";
import Features4 from "@/components/ui/feature-4";
import Hero39 from "@/components/ui/hero-39";
import Integrations2 from "@/components/ui/integrations-2";
import { Pricing1, type PricingPlan } from "@/components/ui/pricing-1";
import Bento2 from "@/components/watermelon/bento-02";
import { APP_URL } from "@/lib/config";

const LANDING_PLANS: PricingPlan[] = [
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

const PETAL_FAQS: FaqItem[] = [
  {
    id: "faq-alias",
    question: "How does Petal stop repeat trials using Gmail tricks?",
    answer:
      "When someone enters john.doe+trial5@gmail.com, Petal removes dots and +tag text and returns johndoe@gmail.com so your app recognizes it as the same inbox.",
  },
  {
    id: "faq-keys",
    question: "Do I need to share my OpenAI, Claude, or Gemini API keys?",
    answer:
      "No. Your AI provider keys stay on your own server. You only send a user ID, model name, and estimated or actual token count.",
  },
  {
    id: "faq-latency",
    question: "Will this slow down sign-ups or AI replies?",
    answer:
      "No. Checks are built to finish in milliseconds, so calling Petal before sign-up or before your model request keeps your app responsive.",
  },
  {
    id: "faq-freeze",
    question: "What happens if bots hit my free AI feature overnight?",
    answer:
      "Per-user monthly dollar caps, prompt size limits, and per-minute rate limits block runaway traffic automatically. You can also pause free-tier requests in one click.",
  },
  {
    id: "faq-billing",
    question: "What is the difference between Founding Pass and Pro?",
    answer:
      "Pro is $19/month for 50,000 checks/month and 5 projects. Founding Pass gives you the same limits for 12 months with a single $49 payment.",
  },
];

export default function HomePage() {
  return (
    <div className="dark min-h-screen overflow-x-clip bg-[#101010]">
      <Hero39 />

      <section id="sandbox" className="mx-auto max-w-4xl scroll-mt-24 px-4 pt-16 sm:px-6">
        <LiveTester />
      </section>

      <SetupStepper />

      <Bento2 />

      <Features4 />

      <PetalWidgetsSection />

      <section id="roi" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-20 sm:px-6">
        <RoiCalculator />
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 pb-20 sm:px-6">
        <div className="space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            Add it in a few lines of code
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Works with Next.js, Node.js, Express, Hono, Python, or plain curl.
          </p>
        </div>
        <CodeQuickstart />
      </section>

      <Integrations2 />

      <section className="mx-auto max-w-6xl space-y-6 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl space-y-2 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Simple pricing
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Costs less than a single drained API key.
          </p>
        </div>
        <Pricing1 plans={LANDING_PLANS} />
      </section>

      <div id="faq" className="scroll-mt-20 px-4 py-12 sm:px-6">
        <Faq6
          title="Questions, answered"
          subtitle="Clear answers on setup, privacy, limits, and billing."
          faqs={PETAL_FAQS}
        />
      </div>

      <div className="mx-auto flex justify-center">
        <Cta1
          title="Launching an AI app soon?"
          description="Start free with 2,500 checks a month, or pay $49 once for 12 months of Pro limits."
          buttonText="Get free API key"
          buttonLink={`${APP_URL}/sign-up`}
          buttonIcon={<ArrowRight className="size-4" />}
        />
      </div>
    </div>
  );
}
