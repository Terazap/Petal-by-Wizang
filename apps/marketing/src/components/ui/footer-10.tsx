"use client";

import * as React from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { FaArrowRight } from "react-icons/fa6";

export interface Footer10NavLink {
  label: string;
  href: string;
}

export interface Footer10LinkColumn {
  title: string;
  links: Footer10NavLink[];
}

export interface Footer10Props {
  bannerTagline?: string;
  bannerHeading?: string;
  bannerCtaLabel?: string;
  bannerCtaHref?: string;
  bannerBackgroundImage?: string;
  contactLabel?: string;
  contactEmail?: string;
  contactEmailHref?: string;
  description?: string;
  newsletterPlaceholder?: string;
  onSubscribe?: (email: string) => void;
  linkColumns?: Footer10LinkColumn[];
  brandName?: string;
  copyright?: string;
}

export function Footer10({
  bannerTagline = "Cloudflare Edge Shield",
  bannerHeading = "Stop fake free trials and runaway AI bills before your wallet takes the hit.",
  bannerCtaLabel = "Get Free API Key",
  bannerCtaHref = "/docs",
  bannerBackgroundImage,
  contactLabel = "Reach out :",
  contactEmail = "support@petal.wizang.com",
  contactEmailHref = "mailto:support@petal.wizang.com",
  description = "Fast disposable-email blocking, Gmail +alias normalization, and per-user LLM dollar caps running at the Cloudflare edge in under 20ms.",
  newsletterPlaceholder = "Get changelog & rule updates",
  onSubscribe,
  linkColumns = [],
  brandName = "Petal",
  copyright = "© 2026 Petal by Wizang. All rights reserved.",
}: Footer10Props) {
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const handleSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubscribe?.(email.trim());
    setEmail("");
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="text-foreground selection:bg-primary/20 w-full border-t border-white/10 bg-[#101010] pt-8">
      <div className="mx-auto w-full max-w-6xl border border-white/10 bg-[#141418] pb-10">
        <div className="bg-primary text-primary-foreground relative overflow-hidden rounded-none px-6 py-12 sm:px-12 sm:py-16 md:px-16">
          {bannerBackgroundImage && (
            <img
              src={bannerBackgroundImage}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 select-none"
            />
          )}

          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="flex flex-row items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 rounded-full py-1 text-xs font-semibold tracking-wider uppercase">
                <div className="size-2 rounded-full bg-zinc-950" />
                <span>{bannerTagline}</span>
              </div>
            </div>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
              <h2 className="max-w-2xl text-2xl leading-tight font-semibold tracking-tight sm:text-3xl md:text-4xl">
                {bannerHeading}
              </h2>

              <div className="shrink-0">
                <a
                  href={bannerCtaHref}
                  className="group inline-flex items-center gap-2.5 rounded-none bg-zinc-950 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-900"
                >
                  <span>{bannerCtaLabel}</span>
                  <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 px-6 sm:px-10 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-zinc-400">{contactLabel}</p>

              <a
                href={contactEmailHref}
                className="group mt-1 inline-flex items-baseline gap-2.5 rounded text-xl font-medium tracking-tight text-white transition-colors duration-200 hover:text-primary sm:text-2xl"
              >
                <span>{contactEmail}</span>
                <FaArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1.5" />
              </a>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              {description}
            </p>
          </div>

          <div className="flex flex-col gap-10 lg:col-span-7">
            <form
              onSubmit={handleSubscribeSubmit}
              className="w-full max-w-md lg:self-end"
            >
              <div className="flex items-center justify-between border-b border-white/20 pb-1 transition-colors duration-200 focus-within:border-primary">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={subscribed ? "Subscribed to Petal updates" : newsletterPlaceholder}
                  required
                  className="h-10 w-full rounded-none border-0 bg-transparent px-0 text-sm text-white placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0"
                  aria-label="Subscribe to updates"
                />

                <button
                  type="submit"
                  className="group text-zinc-400 hover:text-primary rounded p-2 transition-colors duration-200"
                  aria-label="Submit email"
                >
                  <FaArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </button>
              </div>
            </form>

            {linkColumns.length > 0 && (
              <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-6">
                {linkColumns.map((column) => (
                  <div key={column.title} className="flex flex-col">
                    <h3 className="font-mono text-xs font-semibold tracking-widest text-white uppercase">
                      {column.title}
                    </h3>

                    <ul className="mt-4 flex flex-col gap-3">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          {link.href.startsWith("/") ? (
                            <Link
                              href={link.href}
                              className="text-sm text-zinc-400 transition-colors duration-200 hover:text-primary"
                            >
                              {link.label}
                            </Link>
                          ) : (
                            <a
                              href={link.href}
                              className="text-sm text-zinc-400 transition-colors duration-200 hover:text-primary"
                            >
                              {link.label}
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 px-6 pt-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <span className="font-mono text-base font-bold tracking-wider text-white uppercase">
            {brandName}
          </span>

          <span className="text-sm text-zinc-400">{copyright}</span>
        </div>
      </div>
    </footer>
  );
}
