import React from "react";
import { FaMinus, FaPlus } from "react-icons/fa";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Faq6Props {
  title: React.ReactNode;
  subtitle?: string;
  faqs: FaqItem[];
  className?: string;
}

export function Faq6({ title, subtitle, faqs, className }: Faq6Props) {
  return (
    <section
      className={cn(
        "mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-[#141418]",
        className,
      )}
    >
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="flex flex-col justify-start gap-3 border-b border-white/10 p-8 md:col-span-4 md:border-r md:border-b-0 md:p-10 lg:col-span-5">
          <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="text-sm leading-relaxed text-zinc-400">{subtitle}</p>}
        </div>

        <div className="md:col-span-8 lg:col-span-7">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={faq.id}
                value={faq.id}
                className="border-b border-white/10 px-6 last:border-b-0 md:px-8"
              >
                <AccordionTrigger className="group flex items-center py-6 hover:no-underline [&_[data-slot=accordion-trigger-icon]]:!hidden">
                  <div className="flex flex-1 items-center gap-4">
                    <span className="font-mono text-xs text-zinc-500">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-left text-base font-medium text-white">
                      {faq.question}
                    </span>
                  </div>
                  <div className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-zinc-300 transition-colors group-hover:bg-white/10">
                    <FaPlus className="block size-3 group-data-[state=open]:hidden" />
                    <FaMinus className="hidden size-3 group-data-[state=open]:block" />
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pr-10 pb-6 pl-9">
                  <p className="text-sm leading-relaxed text-zinc-400">{faq.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
