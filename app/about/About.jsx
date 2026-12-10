"use client";

import { BrainCircuit, ShieldCheck, Target } from "lucide-react";
import { StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const PILLARS = [
  {
    icon: BrainCircuit,
    title: "AI & Cloud Architecture",
    text: "We design modern web, mobile, and AI-enabled systems engineered for speed, automation, and long-term reliability.",
  },
  {
    icon: Target,
    title: "Business-First Execution",
    text: "Every product is built around measurable client outcomes — faster operations, higher conversions, and transparent analytics.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise-Grade Security",
    text: "Zero-trust practices, encrypted credentials, and automated cloud backups come built into every deployment.",
  },
];

export default function About() {
  return (
    <div className="bg-dark-background text-dark-on-surface">
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
        <TechBackground variant="hero" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-3 sm:px-5 lg:px-6">
          <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            The Architecture of Growth
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text="About Global Infotech India"
            highlight="Global Infotech India"
            className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
          />
          <WordReveal
            text="We bridge the gap between complex digital challenges and seamless, scalable reality."
            className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
          />
        </div>
      </section>

      <section className="bg-dark-surface py-14 lg:py-16">
        <StaggerGrid className="mx-auto grid max-w-[1440px] gap-6 px-3 sm:grid-cols-2 sm:px-5 lg:grid-cols-3 lg:px-6">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title} index={idx} className="h-full">
                <article className="h-full rounded-xl border border-dark-outline-variant bg-white p-7 shadow-md transition hover:border-dark-primary">
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-md bg-dark-primary text-white shadow-sm">
                    <Icon size={24} />
                  </div>
                  <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                    {item.title}
                  </h2>
                  <p className="mt-2 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {item.text}
                  </p>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>
    </div>
  );
}
