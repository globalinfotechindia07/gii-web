"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { getFaqs } from "../../services";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

const FALLBACK_FAQS = [
  {
    q: "What services does your company provide?",
    a: "We provide custom Web Development, Native & Cross-Platform Mobile Apps, white-label SaaS & ERP Platforms, Cybersecurity Audits, IT Consulting, and Digital Marketing.",
  },
  {
    q: "Do you develop custom software for businesses?",
    a: "Yes. Alongside our ready-to-launch SaaS catalog, our engineering team builds bespoke web portals, internal ERPs, and AI-enabled workflows tailored to your business.",
  },
  {
    q: "What industries do you work with?",
    a: "We partner with organizations across Healthcare, Education, Retail & E-Commerce, FinTech, Logistics, and NGOs in India and globally.",
  },
  {
    q: "Do you provide ongoing support and maintenance?",
    a: "Yes, all deployments include optional 24/7 priority support, cloud monitoring, security patching, and flexible Annual Maintenance Contracts (AMC).",
  },
  {
    q: "How long does it take to build a software product?",
    a: "White-label catalog products launch within 48 hours; custom MVPs typically ship in 4–6 weeks depending on integrations and scope.",
  },
  {
    q: "Can your solutions scale as my business grows?",
    a: "Every platform is built on modular cloud architecture so you can add branches, users, and new modules without re-platforming.",
  },
];

export default function FAQ() {
  const { data } = useQuery({
    queryKey: ["faqsContent"],
    queryFn: getFaqs,
    staleTime: 60 * 1000,
  });

  const faqs = data?.items?.length ? data.items : FALLBACK_FAQS;

  return (
    <section id="faq" className="border-t border-dark-outline-variant bg-dark-surface py-20 lg:py-24">
      <div className="mx-auto flex max-w-3xl flex-col gap-10 px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="font-body text-xs font-bold uppercase tracking-[0.1em] text-brand-red">
              Support
            </span>
            <TypewriterHeading
              text="Frequently Asked Questions"
              highlight="Asked Questions"
              className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
            />
            <WordReveal
              text="Everything you need to know about our services and reseller solutions."
              className="font-body text-sm text-dark-on-surface-variant sm:text-base"
            />
          </div>
        </ScrollReveal>

        <StaggerGrid className="flex flex-col gap-3" stagger={0.06}>
          {faqs.map((item, idx) => (
            <StaggerItem key={`${item.q}-${idx}`}>
              <details
                name="faq-group"
                open={idx === 0}
                className="group rounded-lg border border-dark-outline-variant bg-dark-surface-container shadow-md transition-colors open:border-dark-primary"
              >
                <summary className="flex cursor-pointer list-none select-none items-center justify-between gap-4 px-6 py-4 text-dark-on-surface hover:text-dark-primary">
                  <span className="font-body text-base font-semibold">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-dark-primary transition-transform duration-150 group-open:rotate-180"
                  />
                </summary>
                <div className="border-t border-dark-outline-variant/40 px-6 pb-5 pt-3 text-dark-on-surface-variant">
                  <p className="font-body text-sm leading-relaxed">{item.a}</p>
                </div>
              </details>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
