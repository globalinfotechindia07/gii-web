"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  TypewriterHeading,
  WordReveal,
} from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

export default function ServiceDetailLayout({
  badge,
  title,
  highlight,
  subtitle,
  capabilities = [],
  deliverables = [],
  ctaTitle,
  ctaDescription,
}) {
  return (
    <main className="min-h-screen bg-dark-background text-dark-on-surface">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
        <TechBackground variant="hero" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-3 sm:px-5 lg:px-6">
          <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            {badge}
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text={title}
            highlight={highlight}
            className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
          />
          <WordReveal
            text={subtitle}
            className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
          />
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/contact-section"
              className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-6 py-3 font-body text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95"
            >
              <span>Request Consultation</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-md border border-dark-outline-variant bg-white px-6 py-3 font-body text-sm font-semibold text-dark-on-surface shadow-sm hover:bg-dark-surface"
            >
              <span>All Services</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="relative overflow-hidden bg-dark-surface py-16 lg:py-20">
        <TechBackground variant="subtle" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
          <div className="mb-10 text-center">
            <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red">
              Capabilities
            </span>
            <TypewriterHeading
              text="What We Deliver"
              highlight="Deliver"
              className="mt-2 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
            />
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((cap, idx) => (
              <StaggerItem key={cap.title} index={idx} className="h-full">
                <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-dark-outline-variant bg-white p-7 shadow-md transition hover:border-dark-primary">
                  <div>
                    <span className="font-mono text-xs font-bold text-brand-red">
                      0{idx + 1}
                    </span>
                    <h2 className="mt-2 font-headline text-xl font-bold text-dark-on-surface">
                      {cap.title}
                    </h2>
                    <p className="mt-2 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {cap.description}
                    </p>
                  </div>
                  {cap.tag && (
                    <span className="border-t border-dark-outline-variant/60 pt-3 font-mono text-xs font-medium text-dark-primary">
                      {cap.tag}
                    </span>
                  )}
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Deliverables + CTA */}
      <section className="border-t border-dark-outline-variant bg-dark-background py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
          <ScrollReveal direction="scale">
            <div className="rounded-2xl border border-dark-outline-variant bg-dark-surface p-7 shadow-sm sm:p-10">
              <h2 className="font-headline text-2xl font-bold text-dark-on-surface sm:text-3xl">
                Key <span className="text-brand-red">Deliverables</span>
              </h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {deliverables.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-lg border border-dark-outline-variant bg-white px-4 py-3 text-sm font-medium text-dark-on-surface"
                  >
                    <CheckCircle2 size={17} className="shrink-0 text-dark-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="scale" delay={0.1}>
            <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-xl border border-dark-primary bg-gradient-to-r from-dark-secondary-container via-dark-primary to-dark-primary-container p-8 text-white shadow-xl md:flex-row md:p-10">
              <div>
                <h2 className="font-headline text-2xl font-bold text-white sm:text-3xl">
                  {ctaTitle}
                </h2>
                <p className="mt-2 font-body text-sm text-dark-on-primary-container sm:text-base">
                  {ctaDescription}
                </p>
              </div>
              <Link
                href="/contact-section"
                className="inline-flex shrink-0 items-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-6 py-3 font-body text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95"
              >
                <span>Talk to an Expert</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
