"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { APP_URL } from "@/lib/config";

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" {...props}>
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.16v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.16C1.43 8.55 1 10.22 1 12s.43 3.45 1.16 4.93l3.68-2.84z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.16 7.07l3.68 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function Auth9() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#101010] font-sans text-zinc-100 antialiased lg:flex-row">
      {/* Left Edge Shield Panel */}
      <div className="relative flex min-h-[38vh] w-full flex-col justify-between overflow-hidden border-b border-white/10 bg-[#0b0e08] p-8 md:p-12 lg:min-h-screen lg:w-1/2 lg:border-r lg:border-b-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(163,255,18,0.22),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(163,255,18,0.08),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:28px_28px]"
        />

        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-base font-bold tracking-widest text-white uppercase">
            Petal
          </span>

          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white md:text-sm"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            Back to Website
          </Link>
        </div>

        <div className="relative z-10 mt-12 lg:mt-0">
          <h1 className="mb-4 max-w-xl text-4xl leading-[1.1] font-semibold tracking-tight text-white sm:text-5xl">
            Where Edge Speed
            <br />
            <span className="text-primary">Stops Trial Abuse.</span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-zinc-300">
            Petal blocks throwaway emails, Gmail +alias tricks, and runaway AI
            token spend before requests reach your LLM keys.
          </p>
        </div>
      </div>

      {/* Right Onboarding Redirect Panel */}
      <div className="flex w-full flex-col items-center justify-center p-6 sm:p-12 lg:w-1/2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md rounded-xl border border-white/10 bg-[#141418] p-8"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <h2 className="mb-2 text-3xl font-semibold tracking-tight text-white">
              Create your Petal Key
            </h2>
            <p className="text-sm text-zinc-400">
              Start free with 2,500 monthly Cloudflare edge checks. Zero card required.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="mb-6">
            <a
              href={`${APP_URL}/sign-up`}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-white/15 bg-white/5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <GoogleIcon className="text-lg" />
              Continue with Google / Clerk
            </a>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="relative mb-6 flex items-center"
          >
            <div className="grow border-t border-white/10" />
            <span className="px-4 text-xs text-zinc-500">or email</span>
            <div className="grow border-t border-white/10" />
          </motion.div>

          <div className="flex flex-col gap-4">
            <motion.div variants={itemVariants} className="flex flex-col gap-1.5">
              <label htmlFor="petal-email" className="text-sm font-medium text-zinc-200">
                Work Email
              </label>
              <input
                id="petal-email"
                type="email"
                placeholder="founder@yourapp.com"
                className="w-full rounded-lg border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-primary focus:outline-none"
              />
            </motion.div>

            <motion.div variants={itemVariants} className="mt-2">
              <a
                href={`${APP_URL}/sign-up`}
                className="bg-primary text-primary-foreground flex w-full items-center justify-center rounded-lg py-3.5 text-sm font-semibold transition-all hover:bg-primary/90 active:scale-[0.98]"
              >
                Create Free Account
              </a>
            </motion.div>
          </div>

          <motion.div
            variants={itemVariants}
            className="mt-6 text-sm text-zinc-400"
          >
            Already have a Petal project?{" "}
            <a
              href={`${APP_URL}/sign-in`}
              className="font-semibold text-white hover:text-primary hover:underline"
            >
              Log in to Dashboard
            </a>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
