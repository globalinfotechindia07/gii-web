"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { getPrivacyPolicy } from "../../services";
import { TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const FALLBACK = {
  badge: "Legal & Compliance",
  title: "Privacy Policy",
  highlight: "Policy",
  subtitle:
    "Your privacy and data security are fundamental to how Global Infotech India Pvt. Ltd. builds, operates, and supports digital platforms.",
  updatedLabel: "Last Updated: December 2026",
};

export default function Privacy() {
  const { data } = useQuery({
    queryKey: ["privacyPolicyContent"],
    queryFn: getPrivacyPolicy,
    staleTime: 60 * 1000,
  });

  const header = data?.title ? data : FALLBACK;

  return (
    <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
      <TechBackground variant="hero" />
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
          <ShieldCheck size={14} className="text-red-on-dark" />
          {header.badge}
        </span>
        <TypewriterHeading
          as="h1"
          immediate
          speed={48}
          text={header.title}
          highlight={header.highlight}
          className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
        />
        <WordReveal
          text={header.subtitle}
          className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
        />
        <p className="font-mono text-xs text-brand-red">{header.updatedLabel}</p>
      </div>
    </section>
  );
}
