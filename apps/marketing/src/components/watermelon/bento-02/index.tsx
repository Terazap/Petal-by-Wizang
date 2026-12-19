"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Map from "./map";

interface Bento2Props {
  className?: string;
}

const bentoCardClass = cn(
  "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#141418] p-6 duration-300 antialiased",
);

export default function Bento2({ className }: Bento2Props) {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  return (
    <section
      id="features"
      className={cn(
        "flex w-full scroll-mt-20 flex-col items-center justify-center bg-[#101010] px-4 py-16 font-sans antialiased sm:px-6",
        className,
      )}
    >
      <div className="mb-10 max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Built to protect free tiers without friction
        </h2>
        <p className="mt-3 text-sm text-zinc-400 sm:text-base">
          Stop repeat trials at sign-up and cap per-user AI spend before a single runaway script
          empties your balance.
        </p>
      </div>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1 */}
        <div
          className={cn(bentoCardClass, "min-h-[300px] flex-col justify-end md:col-span-2")}
          onMouseEnter={() => setHoveredCard(1)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className="relative z-10 flex w-full flex-1 items-start justify-center">
            <motion.div className="flex w-full flex-col">
              <div className="mb-8 flex flex-col">
                <span className="text-xs text-zinc-400">Sample monthly blocks</span>
                <span className="text-2xl font-semibold text-white tabular-nums">
                  1,842 <span className="text-sm font-normal text-zinc-400">sign-ups stopped</span>
                </span>
              </div>

              <div className="flex h-28 items-end gap-1.5 overflow-hidden">
                {[40, 70, 45, 90, 65, 85, 35, 60, 50, 80, 55, 75].map((height, i) => (
                  <motion.div
                    key={i}
                    className="bg-primary/70 w-full rounded-t-sm"
                    initial={{ height: `${height}%` }}
                    animate={
                      hoveredCard === 1
                        ? {
                            height: [`${height}%`, `${Math.max(15, height - 28)}%`, `${height}%`],
                          }
                        : { height: `${height}%` }
                    }
                    transition={{
                      duration: 2,
                      repeat: hoveredCard === 1 ? Infinity : 0,
                      delay: i * 0.05,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </div>

          <div className="relative z-10 flex flex-col gap-1.5 pt-5">
            <h3 className="text-lg font-semibold text-white">Catch repeat trials early</h3>
            <p className="max-w-md text-sm text-zinc-400">
              Block disposable inboxes, Gmail dot and plus aliases, and sudden sign-up spikes
              before free credits go out.
            </p>
          </div>
        </div>

        {/* Card 2 */}
        <div
          className={cn(bentoCardClass, "min-h-[300px] flex-col justify-start md:col-span-1")}
          onMouseEnter={() => setHoveredCard(2)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className="relative z-10 flex flex-col gap-1.5 pb-4">
            <h3 className="text-lg font-semibold text-white">Four checks in one call</h3>
            <p className="text-sm text-zinc-400">
              One request checks the inbox, domain, history, and limits together.
            </p>
          </div>

          <div className="relative z-10 flex w-full flex-1 items-end pt-4 pb-1">
            <div className="flex w-full flex-col gap-3">
              {[
                { name: "Disposable inbox list", delay: 0.15 },
                { name: "Gmail alias matching", delay: 0.35 },
                { name: "Mail server (MX) check", delay: 0.55 },
                { name: "Per-user dollar caps", delay: 0.75 },
              ].map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-200">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(12)].map((_, j) => (
                      <motion.div
                        key={j}
                        className="bg-primary h-1.5 flex-1 rounded-[1px]"
                        initial={{ opacity: 0.25 }}
                        animate={
                          hoveredCard === 2 ? { opacity: [0.25, 0.9, 0.25] } : { opacity: 0.25 }
                        }
                        transition={{
                          duration: 0.5,
                          delay: hoveredCard === 2 ? item.delay + j * 0.025 : 0,
                          ease: "easeOut",
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div
          className={cn(bentoCardClass, "min-h-[300px] flex-col justify-end md:col-span-1")}
          onMouseEnter={() => setHoveredCard(3)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className="relative z-10 flex w-full flex-1 items-start justify-center pt-6">
            <div className="relative flex w-full flex-col items-center">
              <motion.div
                className="relative z-30 flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-black/50"
                animate={hoveredCard === 3 ? { y: -8 } : { y: 0 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <motion.svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-white"
                  animate={
                    hoveredCard === 3 ? { rotate: [0, -14, 14, -14, 14, 0] } : { rotate: 0 }
                  }
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </motion.svg>
              </motion.div>

              <motion.div
                className="mt-4 flex w-full max-w-[230px] items-center gap-3 rounded-xl border border-white/10 bg-black/60 p-3"
                initial={{ opacity: 0.85, y: 0 }}
                animate={hoveredCard === 3 ? { opacity: 1, y: -4 } : { opacity: 0.85, y: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 26 }}
              >
                <div className="bg-primary size-2 shrink-0 rounded-full" />
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-white">Alias burst stopped</span>
                  <span className="text-[11px] text-zinc-400">14 repeat sign-ups blocked</span>
                </div>
              </motion.div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-1.5 pt-4">
            <h3 className="text-lg font-semibold text-white">Pause free traffic fast</h3>
            <p className="text-sm text-zinc-400">
              Turn on emergency pause in one click when bots find a free endpoint.
            </p>
          </div>
        </div>

        {/* Card 4 */}
        <div
          className={cn(
            bentoCardClass,
            "min-h-[300px] flex-col items-end justify-start text-right md:col-span-2",
          )}
          onMouseEnter={() => setHoveredCard(4)}
          onMouseLeave={() => setHoveredCard(null)}
        >
          <div className="relative z-10 flex flex-col items-end gap-1.5 pb-4">
            <h3 className="text-lg font-semibold text-white">Fast worldwide</h3>
            <p className="max-w-sm text-sm text-zinc-400">
              Checks run close to your users so sign-up forms and chat replies stay quick.
            </p>
          </div>

          <div className="relative z-10 flex min-h-[190px] w-full flex-1 items-end justify-center overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-75"
              style={{
                maskImage: "radial-gradient(ellipse at center, black 30%, transparent 80%)",
                WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
              }}
            >
              <div className="mt-16 w-[140%] min-w-[780px]">
                <Map />
              </div>
            </div>

            <div className="absolute inset-0 h-full w-full">
              {[
                { code: "US", top: "18%", left: "18%", delay: 0 },
                { code: "EU", top: "36%", left: "44%", delay: 0.3 },
                { code: "IN", top: "18%", left: "64%", delay: 0.15 },
                { code: "SG", top: "32%", left: "80%", delay: 0.45 },
              ].map((pin, idx) => (
                <motion.div
                  key={idx}
                  className="absolute flex flex-col items-center"
                  style={{ top: pin.top, left: pin.left }}
                  animate={hoveredCard === 4 ? { y: [0, -5, 0] } : { y: 0 }}
                  transition={{
                    y:
                      hoveredCard === 4
                        ? { duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: pin.delay }
                        : { duration: 0.4 },
                  }}
                >
                  <div className="border-primary/50 text-primary flex size-8 items-center justify-center rounded-full border bg-[#101014] font-mono text-[10px] font-semibold">
                    {pin.code}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
