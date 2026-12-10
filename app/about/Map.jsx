"use client";

import { ScrollReveal, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

export default function FindUs() {
  return (
    <section className="border-t border-dark-outline-variant bg-dark-background py-16 text-center lg:py-20">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <span className="inline-block rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-white">
          Our Location
        </span>

        <TypewriterHeading
          text="Find Us"
          highlight="Us"
          className="mt-4 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
        />

        <WordReveal
          text="Come visit us at our office in Shantiniketan Society, Pratap Nagar, Nagpur, Maharashtra."
          className="mx-auto mb-10 mt-3 max-w-xl font-body text-base text-dark-on-surface-variant"
        />

        <ScrollReveal direction="scale">
          <div className="overflow-hidden rounded-2xl border border-dark-outline-variant shadow-lg">
            <iframe
              title="Google Map Location"
              src="https://www.google.com/maps?q=Nagpur,Maharashtra&output=embed"
              width="100%"
              height="420"
              loading="lazy"
              className="h-[420px] w-full"
            />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
