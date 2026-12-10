"use client";

import React from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { submitContactForm } from "../../services";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  TypewriterHeading,
  WordReveal,
} from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const CONTACT_CARDS = [
  {
    icon: MapPin,
    title: "Address",
    lines: [
      "Global Infotech India Pvt. Ltd.",
      "Shantiniketan Society, Pratap Nagar,",
      "Nagpur, Maharashtra 440022",
    ],
  },
  {
    icon: Phone,
    title: "Phone",
    lines: ["+91 8788610181"],
    href: "tel:+918788610181",
  },
  {
    icon: Mail,
    title: "Email",
    lines: ["info@globalinfotechindia.com"],
    href: "mailto:info@globalinfotechindia.com",
  },
  {
    icon: Clock,
    title: "Business Hours",
    lines: [
      "Monday – Friday: 9:00 AM – 7:00 PM",
      "Saturday: 9:00 AM – 5:00 PM",
    ],
  },
];

export default function ContactSection() {
  const contactMutation = useMutation({ mutationFn: submitContactForm });

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    contactMutation.mutate(
      {
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message"),
      },
      { onSuccess: () => form.reset() }
    );
  };

  return (
    <main className="min-h-screen bg-dark-background text-dark-on-surface">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
        <TechBackground variant="hero" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-3 sm:px-5 lg:px-6">
          <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            Get In Touch
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text="Contact Global Infotech India"
            highlight="Global Infotech India"
            className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
          />
          <WordReveal
            text="Get in touch with our team for web development, mobile app development, SaaS solutions, and IT services. We work with clients globally."
            className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
          />
        </div>
      </section>

      {/* Contact Info + Form */}
      <section className="bg-dark-surface py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 px-3 sm:px-5 lg:grid-cols-12 lg:px-6">
          <div className="lg:col-span-5">
            <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {CONTACT_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <StaggerItem key={card.title} index={idx}>
                    <article className="flex items-start gap-4 rounded-xl border border-dark-outline-variant bg-white p-5 shadow-sm transition hover:border-dark-primary">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-dark-primary text-white">
                        <Icon size={20} />
                      </div>
                      <div>
                        <h2 className="font-headline text-base font-bold text-dark-on-surface">
                          {card.title}
                        </h2>
                        <div className="mt-1 space-y-0.5 font-body text-sm text-dark-on-surface-variant">
                          {card.lines.map((line) =>
                            card.href ? (
                              <a
                                key={line}
                                href={card.href}
                                className="block font-medium text-dark-primary hover:text-brand-red"
                              >
                                {line}
                              </a>
                            ) : (
                              <p key={line}>{line}</p>
                            )
                          )}
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>

          <ScrollReveal direction="scale" className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-dark-outline-variant bg-white p-6 shadow-lg sm:p-8"
            >
              <div className="border-b border-dark-outline-variant/60 pb-4">
                <h2 className="font-headline text-2xl font-bold text-dark-on-surface">
                  Send Us a <span className="text-brand-red">Message</span>
                </h2>
                <p className="mt-1 font-body text-sm text-dark-on-surface-variant">
                  Share your project requirements or reseller inquiry and our team will respond within 24 hours.
                </p>
              </div>

              {contactMutation.isSuccess && (
                <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                  Thank you! Your message has been sent. Our team will get back to you soon.
                </p>
              )}

              {contactMutation.isError && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                  {contactMutation.error?.response?.data?.message ||
                    "Could not send message right now. Please email info@globalinfotechindia.com."}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                    Your Name
                  </label>
                  <input
                    name="name"
                    required
                    minLength={2}
                    type="text"
                    placeholder="John Doe"
                    className="mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                    Your Email
                  </label>
                  <input
                    name="email"
                    required
                    type="email"
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                  Subject
                </label>
                <input
                  name="subject"
                  required
                  minLength={2}
                  type="text"
                  placeholder="Project inquiry / Reseller partnership"
                  className="mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                  Message
                </label>
                <textarea
                  name="message"
                  required
                  minLength={5}
                  rows={5}
                  placeholder="Tell us about your project, timeline, or questions..."
                  className="mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                />
              </div>

              <button
                type="submit"
                disabled={contactMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cta-red to-cta-red-hover px-6 py-3 font-body text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60 sm:w-auto"
              >
                <Send size={16} />
                <span>{contactMutation.isPending ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
