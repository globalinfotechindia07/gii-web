"use client";

import { CheckCircle, ShieldCheck, Target, Zap } from "lucide-react";
import { StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

const POINTS = [
  { text: "Innovation First", icon: Zap },
  { text: "Security Driven", icon: ShieldCheck },
  { text: "Scalable Solutions", icon: Target },
  { text: "Client-Centric", icon: CheckCircle },
  { text: "On-Time Delivery", icon: CheckCircle },
  { text: "24/7 Support", icon: CheckCircle },
];

export default function DigitalIndia() {
  return (
    <section className="border-t border-dark-outline-variant bg-dark-background py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div className="text-center">
          <span className="rounded-full bg-dark-primary px-4 py-1 font-body text-xs font-bold uppercase tracking-wider text-white">
            Digital India Partner
          </span>
          <TypewriterHeading
            text="Empowering Businesses & Institutions"
            highlight="Businesses & Institutions"
            className="mt-4 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
          />
          <WordReveal
            text="From healthcare clinics and educational campuses to growing enterprises, we deliver dependable software engineered in India for the world."
            className="mx-auto mt-3 max-w-2xl font-body text-base text-dark-on-surface-variant"
          />
        </div>

        <StaggerGrid className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {POINTS.map((p, idx) => {
            const Icon = p.icon;
            return (
              <StaggerItem key={p.text} index={idx}>
                <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dark-outline-variant bg-dark-surface p-5 text-center shadow-xs">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-dark-primary text-white">
                    <Icon size={18} />
                  </span>
                  <span className="font-body text-sm font-semibold text-dark-on-surface">
                    {p.text}
                  </span>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
