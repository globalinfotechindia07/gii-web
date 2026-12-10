"use client";

import React from "react";
import { Handshake, Maximize, Rocket, Shield, Star, Users } from "lucide-react";
import { StaggerGrid, StaggerItem, TypewriterHeading } from "../components/ScrollReveal";

const VALUES = [
  { icon: Rocket, title: "Innovation", text: "We constantly explore new technologies to build solutions ahead of the curve." },
  { icon: Handshake, title: "Integrity", text: "Transparent communication, honest timelines, and no hidden charges — always." },
  { icon: Shield, title: "Security", text: "Every product follows industry-leading security standards from day one." },
  { icon: Maximize, title: "Scalability", text: "Architectures designed to grow seamlessly from startup to enterprise scale." },
  { icon: Users, title: "Collaboration", text: "We work as an extension of your team — deeply invested in your success." },
  { icon: Star, title: "Excellence", text: "We don't just deliver projects — we craft experiences that make a lasting impact." },
];

export default function Value() {
  return (
    <section className="border-t border-dark-outline-variant bg-dark-surface py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div className="mb-12 text-center">
          <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red">
            Our Values
          </span>
          <TypewriterHeading
            text="Principles That Guide Us"
            highlight="Guide Us"
            className="mt-2 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
          />
        </div>

        <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((v, idx) => {
            const Icon = v.icon;
            return (
              <StaggerItem key={v.title} index={idx} className="h-full">
                <article className="h-full rounded-xl border border-dark-outline-variant bg-white p-7 shadow-md transition hover:border-dark-primary">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-dark-primary text-white">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-headline text-xl font-bold text-dark-on-surface">
                    {v.title}
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                    {v.text}
                  </p>
                </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
