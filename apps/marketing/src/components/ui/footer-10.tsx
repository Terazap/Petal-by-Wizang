"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import { Input } from "@/components/ui/input";

export interface Footer10NavLink {
  label: string;
  href: string;
}

export interface Footer10LinkColumn {
  title: string;
  links: Footer10NavLink[];
}

export interface Footer10Props {
  bannerHeading?: string;
  bannerCtaLabel?: string;
  bannerCtaHref?: string;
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
  bannerHeading = "Stop paying for fake free trials and bot traffic.",
  bannerCtaLabel = "Get free API key",
  bannerCtaHref = "/docs",
  contactLabel = "Email",
  contactEmail = "ideopark.help@gmail.com",
  contactEmailHref = "mailto:ideopark.help@gmail.com",
  description = "Disposable email checks, Gmail alias matching, and per-user AI spend caps in two API calls.",
  newsletterPlaceholder = "Get product updates",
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
    <footer className="w-full border-t border-white/10 bg-[#101010] pt-10 pb-8">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141418] pb-10">
          <div className="bg-primary text-primary-foreground px-6 py-10 sm:px-10 sm:py-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <h2 className="max-w-xl text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                {bannerHeading}
              </h2>

              <a
                href={bannerCtaHref}
                className="group inline-flex w-fit items-center gap-2 rounded-xl bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-900"
              >
                <span>{bannerCtaLabel}</span>
                <FaArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-zinc-400">{contactLabel}</p>
                <a
                  href={contactEmailHref}
                  className="group hover:text-primary mt-1 inline-flex items-center gap-2 text-lg font-medium text-white transition-colors sm:text-xl"
                >
                  <span>{contactEmail}</span>
                  <FaArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </div>

              <p className="max-w-sm text-sm leading-relaxed text-zinc-400">{description}</p>
            </div>

            <div className="flex flex-col gap-10 lg:col-span-7">
              <form onSubmit={handleSubscribeSubmit} className="w-full max-w-md lg:self-end">
                <div className="focus-within:border-primary flex items-center justify-between border-b border-white/20 pb-1 transition-colors">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={subscribed ? "Thanks for subscribing" : newsletterPlaceholder}
                    required
                    className="h-10 w-full rounded-none border-0 bg-transparent px-0 text-sm text-white placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0"
                    aria-label="Subscribe to updates"
                  />

                  <button
                    type="submit"
                    className="hover:text-primary rounded p-2 text-zinc-400 transition-colors"
                    aria-label="Submit email"
                  >
                    <FaArrowRight className="size-4" />
                  </button>
                </div>
              </form>

              {linkColumns.length > 0 && (
                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                  {linkColumns.map((column) => (
                    <div key={column.title} className="flex flex-col">
                      <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                        {column.title}
                      </h3>

                      <ul className="mt-4 flex flex-col gap-2.5">
                        {column.links.map((link) => (
                          <li key={link.label}>
                            {link.href.startsWith("/") ? (
                              <Link
                                href={link.href}
                                className="hover:text-primary text-sm text-zinc-400 transition-colors"
                              >
                                {link.label}
                              </Link>
                            ) : (
                              <a
                                href={link.href}
                                className="hover:text-primary text-sm text-zinc-400 transition-colors"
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

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 px-6 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-10">
            <Link href="/" className="inline-flex items-center" aria-label={brandName}>
              <Image
                src="/brand/petal-wordmark-dark.png"
                alt="Petal by Wizang"
                width={1106}
                height={386}
                className="h-7 w-auto"
              />
            </Link>
            <span>{copyright}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
