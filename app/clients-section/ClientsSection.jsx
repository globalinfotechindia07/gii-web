"use client";

import {
  Building2, GraduationCap, HeartHandshake, Hospital, Store, Truck,
} from "lucide-react";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

const INDUSTRIES = [
  {
    icon: Hospital,
    title: "Healthcare & Clinics",
    description:
      "EMR, dental practice suites, AI triage, and telehealth portals for multi-branch hospitals.",
    stat: "40+ Clinic Networks",
  },
  {
    icon: GraduationCap,
    title: "Schools & EdTech",
    description:
      "Unified school ERPs, online exam engines, parent apps, and automated fee management.",
    stat: "60+ Campuses Live",
  },
  {
    icon: Store,
    title: "Retail & E-Commerce",
    description:
      "GST billing POS, barcode inventory sync, and omnichannel storefronts built to convert.",
    stat: "35+ Retail Chains",
  },
  {
    icon: Building2,
    title: "FinTech & Enterprises",
    description:
      "Payroll compliance, HRMS automation, and zero-trust security audits for growing firms.",
    stat: "SOC-Aligned Workflows",
  },
  {
    icon: Truck,
    title: "Logistics & Supply Chain",
    description:
      "Real-time fleet dispatch, warehouse tracking, and automated vendor settlement dashboards.",
    stat: "Real-Time GPS Telemetry",
  },
  {
    icon: HeartHandshake,
    title: "NGOs & Public Sector",
    description:
      "Donor management, impact reporting portals, and accessible citizen service platforms.",
    stat: "Global Impact Ready",
  },
];

export default function ClientsSection() {
  return (
    <section id="industries" className="border-t border-dark-outline-variant bg-dark-surface py-20 lg:py-24">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-3 sm:px-5 lg:px-6">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <span className="font-body text-xs font-bold uppercase tracking-[0.1em] text-brand-red">
                Vertical Expertise
              </span>
              <TypewriterHeading
                text="Industries We Transform"
                highlight="Transform"
                className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
              />
            </div>
            <WordReveal
              text="Domain-tested software architectures tailored for compliance, high concurrency, and everyday reliability."
              className="max-w-md font-body text-sm text-dark-on-surface-variant sm:text-base"
            />
          </div>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title} index={idx} className="h-full">
                <article className="flex h-full items-start gap-4 rounded-xl border border-dark-outline-variant bg-dark-surface-container p-6 shadow-md transition-colors hover:border-dark-primary">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-dark-primary bg-dark-primary text-dark-on-primary shadow-md">
                    <Icon size={22} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-headline text-base font-bold text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {item.description}
                    </p>
                    <span className="pt-1 font-mono text-xs font-medium text-brand-red">
                      {item.stat}
                    </span>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
