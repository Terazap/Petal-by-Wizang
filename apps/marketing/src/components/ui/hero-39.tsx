"use client";

import { useState } from "react";
import Link from "next/link";
import posthog from "posthog-js";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, CheckCircle2, Search, ShieldAlert, Terminal } from "lucide-react";
import Button1 from "@/components/button-1";
import Button5 from "@/components/button-5";
import Button9 from "@/components/button-9";
import { APP_URL } from "@/lib/config";

interface HeroQuickResult {
  allowed: boolean;
  reason: string;
  canonicalEmail: string;
  latencyMs: number;
}

const PLAIN_REASONS: Record<string, string> = {
  ok: "Looks real",
  disposable_email: "Disposable inbox",
  invalid_mx: "No working mail server",
  invalid_email: "Invalid email format",
  duplicate_alias: "Matches an earlier sign-up",
  ip_limit_exceeded: "Too many sign-ups from this IP",
};

export default function Hero39() {
  const [email, setEmail] = useState("john.doe+trial5@gmail.com");
  const [loading, setLoading] = useState(false);
  const [quickResult, setQuickResult] = useState<HeroQuickResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isEmpty = !email.trim();

  async function handleQuickCheck(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    try {
      if (posthog.__loaded) {
        posthog.capture("hero_email_check", { domain: trimmed.split("@")[1] || "invalid" });
      }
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
        setError(data?.error || "Could not check that email.");
        setQuickResult(null);
      } else {
        setQuickResult(data as HeroQuickResult);
      }
    } catch {
      setError("Network error. Please try again.");
      setQuickResult(null);
    } finally {
      setLoading(false);
    }
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.08 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 24, stiffness: 140 },
    },
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-white/10 bg-[#101010] pt-12 pb-20 font-sans antialiased">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center sm:px-6">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex w-full flex-col items-center pt-4"
        >
          <motion.h1
            variants={itemVariants}
            className="text-[2.6rem] leading-[1.06] font-semibold tracking-tight text-balance text-white sm:text-[3.75rem] md:text-[4.5rem]"
          >
            Stop fake free trials
            <span className="block text-primary">and runaway AI bills.</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg"
          >
            Check sign-ups for throwaway emails and Gmail{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-zinc-100">
              +alias
            </code>{" "}
            tricks, and cap monthly AI spend per user before you call OpenAI, Claude, or Gemini.
          </motion.p>

          <motion.form
            onSubmit={handleQuickCheck}
            variants={itemVariants}
            className="mt-8 w-full max-w-[600px]"
          >
            <div className="rounded-full border border-white/15 bg-white/5 p-1.5 backdrop-blur-md">
              <div className="flex h-[52px] w-full items-center justify-between gap-2 rounded-full bg-[#16161b] pr-1.5 pl-5">
                <div className="flex flex-1 items-center gap-3">
                  <Search className="size-4 shrink-0 text-zinc-400" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter an email (e.g. john.doe+trial@gmail.com)"
                    aria-label="Email address to test"
                    className="w-full bg-transparent font-mono text-xs text-white placeholder:text-zinc-500 focus:outline-none sm:text-sm"
                  />
                </div>
                {loading ? (
                  <Button9 label="Checking" className="h-[40px] shrink-0 rounded-full px-5" />
                ) : isEmpty ? (
                  <Button5 label="Type email" className="h-[40px] shrink-0 rounded-full px-4 text-xs" />
                ) : (
                  <Button1
                    type="submit"
                    className="h-[40px] shrink-0 rounded-full px-5 text-xs sm:text-sm"
                  >
                    Test email
                  </Button1>
                )}
              </div>
            </div>
          </motion.form>

          {error && <p className="mt-3 text-xs font-medium text-red-400">{error}</p>}

          {quickResult && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-[#141418] px-4 py-2.5 font-mono text-xs text-zinc-200">
              {quickResult.allowed ? (
                <CheckCircle2 className="text-primary size-4" />
              ) : (
                <ShieldAlert className="size-4 text-red-400" />
              )}
              <span className="font-semibold text-white">
                {quickResult.allowed ? "Allowed" : "Blocked"}
              </span>
              <span className="text-zinc-500">·</span>
              <span>{PLAIN_REASONS[quickResult.reason] || quickResult.reason}</span>
              <span className="text-zinc-500">·</span>
              <span className="text-zinc-400">
                Normalized:{" "}
                <strong className="text-zinc-100">{quickResult.canonicalEmail || "—"}</strong>
              </span>
              <span className="text-zinc-500">·</span>
              <span className="text-primary">{quickResult.latencyMs}ms</span>
            </div>
          )}

          <motion.div
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <Button1 asChild size="lg" className="h-11 rounded-lg px-6">
              <a href={`${APP_URL}/sign-up`}>
                Get free API key
                <ArrowRight className="ml-1.5 size-4" />
              </a>
            </Button1>
            <Button1
              asChild
              variant="outline"
              size="lg"
              className="h-11 rounded-lg border-white/15 bg-transparent px-6 font-medium text-white hover:bg-white/10"
            >
              <Link href="/docs">
                <Terminal className="text-primary mr-1.5 size-4" />
                Read docs
              </Link>
            </Button1>
          </motion.div>

          <motion.p variants={itemVariants} className="mt-8 text-xs text-zinc-500 sm:text-sm">
            Works with Next.js, Node.js, Express, Hono, Python, or plain curl.
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
