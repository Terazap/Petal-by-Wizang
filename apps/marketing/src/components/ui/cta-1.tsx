import React from "react";
import Button1 from "@/components/button-1";

export interface CTAProps {
  title: string;
  description?: string;
  buttonText: string;
  buttonLink?: string;
  buttonIcon?: React.ReactNode;
  onButtonClick?: () => void;
}

export function Cta1({
  title,
  description,
  buttonText,
  buttonLink,
  buttonIcon,
  onButtonClick,
}: CTAProps) {
  return (
    <section className="w-full max-w-6xl py-16">
      <div className="mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-[#141418] p-8 md:flex-row md:items-center md:p-12">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-white md:text-4xl">
              {title}
            </h2>
            {description && (
              <p className="text-sm leading-relaxed text-zinc-400 md:text-base">{description}</p>
            )}
          </div>

          <div className="w-full shrink-0 md:w-auto">
            {buttonLink ? (
              <Button1 asChild size="lg" className="h-11 w-full rounded-xl px-7 md:w-auto">
                <a href={buttonLink}>
                  {buttonText}
                  {buttonIcon && <span className="ml-2 flex items-center">{buttonIcon}</span>}
                </a>
              </Button1>
            ) : (
              <Button1
                size="lg"
                onClick={onButtonClick}
                className="h-11 w-full rounded-xl px-7 md:w-auto"
              >
                {buttonText}
                {buttonIcon && <span className="ml-2 flex items-center">{buttonIcon}</span>}
              </Button1>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
