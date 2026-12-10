"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { getWhyChooseUs } from "../../services";
import { ScrollReveal, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

const FALLBACK_HEADER = {
  badge: "Our Edge",
  title: "Why Choose Us",
  highlight: "Choose Us",
  description:
    "We don't just build software; we engineer growth. Our methodology combines cutting-edge tech with human-centric design to scale your vision.",
  ctaLabel: "Get Started",
  ctaHref: "/contact-section",
};

export default function WhyChooseUsHeader() {
  const { data } = useQuery({
    queryKey: ["whyChooseUsContent"],
    queryFn: getWhyChooseUs,
    staleTime: 60 * 1000,
  });

  const header = data?.header || FALLBACK_HEADER;

  return (
    <section id="why-us" className="bg-dark-surface pt-20 lg:pt-24">
      <ScrollReveal>
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-4 px-4 text-center sm:px-6 lg:px-8">
          <span className="rounded-full bg-dark-primary px-3.5 py-1 font-body text-xs font-bold uppercase tracking-wider text-dark-on-primary shadow-md">
            {header.badge}
          </span>
          <TypewriterHeading
            text={header.title}
            highlight={header.highlight}
            className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
          />
          <WordReveal
            text={header.description}
            className="max-w-2xl text-pretty font-body text-base leading-relaxed text-dark-on-surface-variant"
          />
          <Link
            href={header.ctaHref || "/contact-section"}
            className="inline-flex items-center gap-2 rounded-md bg-dark-primary px-5 py-2.5 font-body text-sm font-semibold text-dark-on-primary shadow-lg transition-colors hover:bg-dark-primary-container"
          >
            <span>{header.ctaLabel || "Get Started"}</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </ScrollReveal>
    </section>
  );
}
