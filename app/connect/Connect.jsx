"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import {
  ArrowLeft, ArrowRight, Boxes, CheckCircle2, CreditCard, Mail, Palette, Star,
} from "lucide-react";
import { getTestimonials } from "../../services";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

import "swiper/css";
import "swiper/css/pagination";

const FALLBACK_TESTIMONIALS = [
  {
    quote:
      "Their Dental Clinic Management suite streamlined all four of our Nagpur branches. Patient scheduling and automated follow-ups doubled our retention.",
    name: "Dr. Ananya Deshmukh",
    role: "Director, SmileCraft Dental Chains",
    rating: 5,
  },
  {
    quote:
      "As a white-label reseller, we launched our own School ERP in under 48 hours. Global Infotech's backend reliability and support are unmatched.",
    name: "Rohan Kulkarni",
    role: "Founder, EduBridge Solutions",
    rating: 5,
  },
  {
    quote:
      "Their cybersecurity audit and cloud migration cut our infrastructure latency by 40% while keeping every compliance check green.",
    name: "Vikramaditya Rao",
    role: "CTO, Kanu Ventures",
    rating: 5,
  },
  {
    quote:
      "Enterprise HRMS & Payroll saved our HR team 20+ hours every month on attendance reconciliation and statutory payslips.",
    name: "Meera Nair",
    role: "VP People, Sarthi Logistics",
    rating: 5,
  },
  {
    quote:
      "From UI/UX strategy to Flutter mobile delivery, their engineers delivered our UK partner portal right on schedule.",
    name: "Oliver Bennett",
    role: "Director, GIBC UK",
    rating: 5,
  },
  {
    quote:
      "The 24/7 support team is genuinely responsive. Every custom feature request we raised was shipped in the very next sprint.",
    name: "Siddharth Joshi",
    role: "CEO, Felix-ITs",
    rating: 5,
  },
];

const STEPS = [
  {
    step: "STEP 01",
    icon: Boxes,
    gradient: "from-dark-primary to-dark-secondary-container",
    title: "Select Your Product",
    description:
      "Pick from our ready-to-launch School ERP, Dental Suite, HRMS, or Telehealth platforms from the Partner Catalog.",
    points: ["Full Interactive Sandbox Demo", "Flexible Annual or Lifetime License"],
  },
  {
    step: "STEP 02",
    icon: Palette,
    gradient: "from-cta-red to-cta-red-hover",
    title: "White-Label & Brand",
    description:
      "We configure your custom domain, company logo, color theme, and client onboarding portal within 48 hours.",
    points: ["Custom Domain & SSL Provisioned", "100% Your Brand Identity"],
  },
  {
    step: "STEP 03",
    icon: CreditCard,
    gradient: "from-dark-primary to-dark-secondary-container",
    title: "Launch & Earn",
    description:
      "Onboard clients globally, set your own subscription pricing, and rely on our 24/7 engineering team for cloud uptime.",
    points: ["Keep 100% Client Pricing Control", "Zero Maintenance Overhead"],
  },
];

export default function Connect() {
  const { data } = useQuery({
    queryKey: ["testimonialsContent"],
    queryFn: getTestimonials,
    staleTime: 60 * 1000,
  });

  const testimonials = data?.items?.length ? data.items : FALLBACK_TESTIMONIALS;

  return (
    <>
      {/* How It Works (Reseller Launch Process) */}
      <section id="how-it-works" className="border-t border-dark-outline-variant bg-dark-background py-20 lg:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-12 px-3 sm:px-5 lg:px-6">
          <ScrollReveal>
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
              <span className="rounded-full bg-dark-primary px-3.5 py-1 font-body text-xs font-bold uppercase tracking-wider text-dark-on-primary shadow-md">
                Reseller Program
              </span>
              <TypewriterHeading
                text="Launch Your SaaS Brand in 3 Steps"
                highlight="SaaS Brand"
                className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
              />
              <WordReveal
                text="Start selling enterprise-grade software under your own brand name with zero engineering overhead."
                className="text-pretty font-body text-base text-dark-on-surface-variant"
              />
            </div>
          </ScrollReveal>

          <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.step} index={idx} className="h-full">
                  <article className="flex h-full flex-col justify-between gap-5 rounded-xl border border-dark-outline-variant bg-dark-surface-container p-7 shadow-lg transition-colors hover:border-dark-primary">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-md bg-gradient-to-br ${item.gradient} text-white shadow-md`}
                        >
                          <Icon size={22} />
                        </div>
                        <span className="font-mono text-xs font-semibold text-brand-red">{item.step}</span>
                      </div>
                      <h3 className="font-headline text-[22px] font-bold leading-7 text-dark-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-sm leading-relaxed text-dark-on-surface-variant">
                        {item.description}
                      </p>
                    </div>
                    <ul className="flex flex-col gap-2 border-t border-dark-outline-variant/50 pt-3 font-body text-sm text-dark-on-surface-variant">
                      {item.points.map((point) => (
                        <li key={point} className="flex items-center gap-2">
                          <CheckCircle2 size={16} className="shrink-0 text-dark-primary" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Client Testimonials Carousel */}
      <section id="testimonials" className="overflow-x-clip border-t border-dark-outline-variant bg-dark-surface py-20 lg:py-24">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <span className="font-body text-xs font-bold uppercase tracking-[0.1em] text-brand-red">
                Client Success
              </span>
              <TypewriterHeading
                text="What Our Partners Say"
                highlight="Partners Say"
                className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
              />
            </div>
            <WordReveal
              text="Trusted by clinics, educational institutions, and technology resellers across India and the UK."
              className="max-w-md font-body text-sm text-dark-on-surface-variant sm:text-base"
            />
          </div>

          <div className="flex flex-col gap-6">
            <Swiper
              key={testimonials.length}
              modules={[Autoplay, Navigation, Pagination]}
              slidesPerView={1}
              spaceBetween={24}
              speed={700}
              grabCursor
              loop={testimonials.length > 3}
              autoplay={{
                delay: 4200,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              navigation={{
                prevEl: ".testimonial-prev",
                nextEl: ".testimonial-next",
              }}
              pagination={{
                el: ".testimonial-pagination",
                clickable: true,
              }}
              breakpoints={{
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="w-full overflow-hidden !pb-2"
            >
              {testimonials.map((t, idx) => (
                <SwiperSlide key={`${t.name}-${idx}`} className="!h-auto">
                  <article className="flex h-full flex-col justify-between gap-6 rounded-xl border border-dark-outline-variant bg-dark-surface-container p-7 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-dark-primary">
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-1 text-warning">
                        {Array.from({ length: Math.min(Math.max(Number(t.rating || 5), 1), 5) }, (_, i) => (
                          <Star key={i} size={16} fill="currentColor" />
                        ))}
                      </div>
                      <p className="text-pretty font-body text-sm leading-relaxed text-dark-on-surface-variant">
                        &ldquo;{t.quote.replace(/^"+|"+$/g, "")}&rdquo;
                      </p>
                    </div>
                    <div className="flex flex-col border-t border-dark-outline-variant/50 pt-4">
                      <span className="font-headline text-base font-semibold text-dark-on-surface">
                        {t.name}
                      </span>
                      <span className="font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                        {t.role}
                      </span>
                    </div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="flex items-center justify-between gap-4">
              <div className="testimonial-pagination flex items-center gap-2 [&_.swiper-pagination-bullet-active]:!w-8 [&_.swiper-pagination-bullet-active]:!rounded-full [&_.swiper-pagination-bullet-active]:!bg-dark-primary [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:cursor-pointer [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:bg-dark-outline-variant [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all" />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous testimonials"
                  className="testimonial-prev inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary"
                >
                  <ArrowLeft size={17} />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonials"
                  className="testimonial-next inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary"
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Start Your Journey CTA */}
      <section id="contact-cta" className="bg-dark-background py-16 lg:py-20">
        <ScrollReveal direction="scale" className="mx-auto max-w-5xl px-3 sm:px-5 lg:px-6">
          <div className="flex flex-col items-center gap-6 rounded-xl border border-dark-primary bg-gradient-to-br from-dark-secondary-container via-dark-primary to-dark-primary-container p-8 text-center shadow-2xl md:p-14">
            <span className="rounded-full border border-dark-on-primary/30 bg-dark-on-primary/15 px-3.5 py-1 font-body text-xs font-bold uppercase tracking-wider text-dark-on-primary">
              Start Your Journey
            </span>
            <TypewriterHeading
              text="Ready to Scale Up?"
              highlight="Scale Up?"
              highlightClassName="text-red-on-dark"
              cursorClassName="bg-red-on-dark"
              className="text-balance font-headline text-3xl font-bold text-dark-on-primary md:text-5xl md:leading-[54px]"
            />
            <p className="max-w-xl font-body text-base text-dark-on-primary-container sm:text-lg">
              Let&apos;s build something extraordinary together — Smart, Secure, and Scalable.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/contact-section"
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-6 py-3 font-body text-sm font-semibold text-on-cta-red shadow-xl transition-opacity hover:opacity-95"
              >
                <Mail size={16} />
                <span>Get In Touch</span>
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-md bg-dark-surface-container px-6 py-3 font-body text-sm font-semibold text-dark-primary shadow-lg transition-colors hover:bg-dark-surface-container-high"
              >
                <span>Explore Services</span>
                <ArrowRight size={16} />
              </Link>
            </div>
            <p className="pt-2 font-mono text-xs uppercase tracking-wider text-dark-on-primary-container">
              Free Consultation · 24/7 Priority Support · Expert Team
            </p>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
