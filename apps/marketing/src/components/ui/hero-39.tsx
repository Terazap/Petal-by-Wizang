"use client";

import { useState } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, Search, ShieldAlert, Terminal } from "lucide-react";
import { APP_URL } from "@/lib/config";

interface HeroQuickResult {
  allowed: boolean;
  reason: string;
  canonicalEmail: string;
  latencyMs: number;
}

export default function Hero39() {
  const [email, setEmail] = useState("john.doe+trial5@gmail.com");
  const [loading, setLoading] = useState(false);
  const [quickResult, setQuickResult] = useState<HeroQuickResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleQuickCheck(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    try {
      posthog.capture("hero_edge_check", { domain: trimmed.split("@")[1] || "invalid" });
    } catch {
      // Ignore analytics errors
    }

    try {
      const res = await fetch("/api/demo-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Edge check failed.");
        setQuickResult(null);
      } else {
        setQuickResult(data as HeroQuickResult);
      }
    } catch {
      setError("Network error reaching Petal edge.");
      setQuickResult(null);
    } finally {
      setLoading(false);
    }
  }

  const contentContainerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.12 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 24, stiffness: 120 },
    },
  };

  const titleLineVariants: Variants = {
    hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 26, stiffness: 90 },
    },
  };

  const logosContainerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.5 },
    },
  };

  const logoItemVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-white/10 bg-[#101010] pt-10 pb-20 font-sans antialiased">
      {/* Technical Dot Grid + Lime Glow (landing-01 aesthetic) */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(163,255,18,0.12) 0%, rgba(163,255,18,0.03) 45%, transparent 75%)",
        }}
      />

      {/* Technical Hairline Framing */}
      <div className="pointer-events-none absolute top-8 right-0 left-0 hidden h-px bg-white/5 lg:block" />
      <div className="pointer-events-none absolute top-0 bottom-0 left-8 hidden w-px bg-white/5 md:left-16 lg:block" />
      <div className="pointer-events-none absolute top-0 right-8 bottom-0 hidden w-px bg-white/5 md:right-16 lg:block" />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 text-center sm:px-6">
        <motion.div
          variants={contentContainerVariants}
          initial="hidden"
          animate="show"
          className="flex w-full max-w-4xl flex-col items-center pt-6"
        >
          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-2.5 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 backdrop-blur-sm">
              <span className="size-1.5 animate-pulse rounded-full bg-primary shadow-[0_0_8px_#a3ff12]" />
              <span className="font-mono text-xs font-semibold tracking-wider text-primary uppercase">
                Cloudflare Edge Shield · Under 20ms
              </span>
            </div>
          </motion.div>

          <motion.h1 className="mt-6 text-[2.75rem] leading-[1.03] font-semibold tracking-tight text-balance text-white sm:text-[4rem] md:text-[5rem]">
            <motion.span variants={titleLineVariants} className="block">
              Stop fake free trials
            </motion.span>
            <motion.span variants={titleLineVariants} className="block">
              and{" "}
              <span className="font-serif italic text-primary">
                drained AI keys.
              </span>
            </motion.span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
          >
            One fast Cloudflare edge check before sign-up and before every LLM
            call. Block throwaway emails, Gmail{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-white">
              +alias
            </code>{" "}
            tricks, and runaway token loops in 5 minutes.
          </motion.p>

          {/* Interactive Pill Check Bar from Hero39 */}
          <motion.form
            onSubmit={handleQuickCheck}
            variants={itemVariants}
            className="mt-8 w-full max-w-[600px]"
          >
            <div className="rounded-full border border-white/15 bg-white/5 p-1.5 shadow-2xl backdrop-blur-md">
              <div className="flex h-[52px] w-full items-center justify-between rounded-full bg-[#16161b] pr-1.5 pl-5">
                <div className="flex flex-1 items-center gap-3">
                  <Search className="h-4.5 w-4.5 shrink-0 text-zinc-400" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Try john.doe+trial@gmail.com or test@mailinator.com"
                    aria-label="Test email on Cloudflare edge"
                    className="w-full bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 focus:outline-none sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[40px] shrink-0 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-transform hover:bg-primary/90 active:scale-[0.97] sm:text-sm"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Check Edge"
                  )}
                </button>
              </div>
            </div>
          </motion.form>

          {error && (
            <div className="mt-3 text-xs font-medium text-red-400">{error}</div>
          )}

          {quickResult && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/15 bg-[#141418] px-4 py-2 font-mono text-xs text-zinc-200">
              {quickResult.allowed ? (
                <CheckCircle2 className="size-4 text-primary" />
              ) : (
                <ShieldAlert className="size-4 text-red-400" />
              )}
              <span>
                {quickResult.allowed ? "CLEAN" : "BLOCKED"} ({quickResult.reason})
              </span>
              <span className="text-zinc-500">·</span>
              <span className="text-zinc-400">
                Canonical: <strong className="text-white">{quickResult.canonicalEmail || "—"}</strong>
              </span>
              <span className="text-zinc-500">·</span>
              <span className="text-primary">{quickResult.latencyMs}ms</span>
            </div>
          )}

          {/* Dual CTAs */}
          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-4"
          >
            <a
              href={`${APP_URL}/sign-up`}
              className="group bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center gap-2 rounded-none px-7 py-3 text-sm font-bold tracking-wide uppercase transition-all active:scale-[0.97]"
            >
              Get Free API Key
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <Link
              href="/docs"
              className="inline-flex items-center justify-center gap-2 rounded-none border border-white/15 bg-white/[0.03] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
            >
              <Terminal className="h-4 w-4 text-primary" />
              Read 5-Min Docs
            </Link>
          </motion.div>
        </motion.div>

        {/* Bottom Compatibility Strip */}
        <div className="mt-14 flex w-full flex-col items-center justify-center">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-4 font-mono text-[11px] font-semibold tracking-widest text-zinc-500 uppercase"
          >
            Drop into any AI &amp; SaaS stack
          </motion.p>

          <motion.div
            variants={logosContainerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-wrap items-center justify-center gap-8 text-zinc-400 sm:gap-12"
          >
            {["Next.js", "Cloudflare Workers", "OpenAI + Claude", "Neon + Clerk", "Dodo Payments"].map(
              (stack) => (
                <motion.div
                  key={stack}
                  variants={logoItemVariants}
                  className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase sm:text-sm"
                >
                  {stack}
                </motion.div>
              )
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
