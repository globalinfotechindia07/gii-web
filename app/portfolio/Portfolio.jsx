"use client";

import React from "react";
import { TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

export default function Portfolio() {
  return (
    <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
      <TechBackground variant="hero" />
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-3 sm:px-5 lg:px-6">
        <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
          Our Work
        </span>
        <TypewriterHeading
          as="h1"
          immediate
          speed={48}
          text="Portfolio — Global Infotech India"
          highlight="Global Infotech India"
          className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
        />
        <WordReveal
          text="A showcase of enterprise platforms, ERPs, fintech apps, and digital solutions we've built for clients across India and beyond."
          className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
        />
      </div>
    </section>
  );
}
