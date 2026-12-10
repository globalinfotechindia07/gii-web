"use client";

import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Cloud, Globe, Network, ShieldCheck, Smartphone, TrendingUp,
} from "lucide-react";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const EXPERTISE_ITEMS = [
  {
    icon: Globe,
    title: "Web Development",
    subtitle: "Modern Full-Stack",
    description:
      "Custom responsive websites and enterprise web applications built with modern frameworks for every screen size.",
    points: [
      "Custom React & Next.js Apps",
      "REST & GraphQL API Integrations",
      "SEO & Core Web Vitals Ready",
    ],
    cta: "Discuss a Project",
    href: "/contact-section",
  },
  {
    icon: Smartphone,
    title: "App Development",
    subtitle: "iOS & Android",
    description:
      "Native and cross-platform mobile apps engineered for smooth performance using Flutter and React Native.",
    points: [
      "Flutter & React Native Builds",
      "Offline Sync & Push Alerts",
      "App Store & Play Store Launch",
    ],
    cta: "Build Your App",
    href: "/contact-section",
  },
  {
    icon: Cloud,
    title: "SaaS & ERP Solutions",
    subtitle: "Cloud Platforms",
    description:
      "Scalable cloud-based SaaS platforms and custom ERP systems tailored for schools, clinics, and enterprises.",
    points: [
      "Multi-Tenant Cloud Architecture",
      "White-Label Reseller Ready",
      "Role-Based Access & Reports",
    ],
    cta: "View SaaS Catalog",
    href: "/resell",
  },
  {
    icon: ShieldCheck,
    title: "Cybersecurity",
    subtitle: "Zero-Trust Defense",
    description:
      "Penetration testing, security audits, firewall setup, and enterprise-grade network protection.",
    points: [
      "VAPT & Compliance Audits",
      "SSL, WAF & DDoS Hardening",
      "24/7 Threat Monitoring",
    ],
    cta: "Request Security Audit",
    href: "/services/cybersecurity",
  },
  {
    icon: Network,
    title: "IT Consulting",
    subtitle: "Digital Strategy",
    description:
      "Strategic IT consulting and workflow automation to align modern technology with your business goals.",
    points: [
      "Cloud Migration Roadmaps",
      "AI & Workflow Automation",
      "Dedicated CTO Advisory",
    ],
    cta: "Book Consultation",
    href: "/services/it-consulting",
  },
  {
    icon: TrendingUp,
    title: "Digital Marketing",
    subtitle: "Growth & SEO",
    description:
      "Data-driven SEO, Google Ads, and social media campaigns that drive qualified traffic and measurable growth.",
    points: [
      "Technical SEO & Local Ranking",
      "Performance Meta & Google Ads",
      "Conversion Analytics Dashboards",
    ],
    cta: "Scale Your Reach",
    href: "/services/digital-marketing",
  },
];

export default function ServicesSection() {
  return (
    <section id="expertise" className="relative overflow-hidden bg-dark-surface py-20 lg:py-24">
      <TechBackground variant="subtle" />
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-12 px-3 sm:px-5 lg:px-6">
        <ScrollReveal>
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-7">
              <span className="font-body text-xs font-bold uppercase tracking-[0.1em] text-brand-red">
                Our Expertise
              </span>
              <TypewriterHeading
                text="Future-Ready Digital Solutions"
                highlight="Digital Solutions"
                className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
              />
            </div>
            <div className="lg:col-span-5">
              <WordReveal
                text="We bridge the gap between complex business challenges and seamless digital reality across web, mobile, and cloud."
                className="text-pretty font-body text-base leading-relaxed text-dark-on-surface-variant"
              />
            </div>
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {EXPERTISE_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title} index={idx} className="h-full">
                <article className="flex h-full flex-col justify-between gap-5 rounded-lg border border-dark-outline-variant bg-dark-surface-container p-7 shadow-lg transition-colors duration-150 hover:border-dark-primary">
                  <div className="flex flex-col gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-md border border-dark-primary bg-dark-primary text-dark-on-primary shadow-md">
                      <Icon size={24} />
                    </div>
                    <header className="flex flex-col gap-1">
                      <h3 className="font-headline text-[22px] font-bold leading-7 text-dark-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                        {item.subtitle}
                      </p>
                    </header>
                    <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {item.description}
                    </p>
                    <ul className="flex flex-col gap-2 border-t border-dark-outline-variant/50 pt-3 font-body text-sm text-dark-on-surface-variant">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="shrink-0 text-dark-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-dark-primary transition-colors hover:text-brand-red"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight size={15} />
                  </Link>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
