"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, useInView } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import { ArrowRight, Sparkles } from "lucide-react";
import { getHeroContent } from "../../services";
import { ScrollReveal, TypewriterHeading } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const FALLBACK_HERO = {
  slides: [
    {
      badge: "Leading India Digital Evolution",
      titlePrefix: "Architecting",
      titleHighlight: "Next-Gen",
      titleSuffix: "Digital Experiences",
      description:
        "We transform bold ideas into enterprise-grade reality. Empowering businesses, clinics, and schools with elite Web, AI, and Cloud architecture built for speed, security, and scale.",
      primaryCta: { label: "Explore Our Tech", href: "#catalog" },
      secondaryCta: { label: "Work With Us", href: "/contact-section" },
    },
    {
      badge: "White-Label Reseller Ecosystem",
      titlePrefix: "Launch Your",
      titleHighlight: "SaaS Brand",
      titleSuffix: "in 48 Hours",
      description:
        "Partner with Global Infotech India to resell ready-to-deploy School ERPs, Dental Suites, and Business Platforms under your own brand with 24/7 engineering support.",
      primaryCta: { label: "Browse Resell Catalog", href: "/resell" },
      secondaryCta: { label: "Become a Reseller", href: "/register" },
    },
    {
      badge: "Cloud, AI & Zero-Trust Security",
      titlePrefix: "Smart, Secure &",
      titleHighlight: "Scalable",
      titleSuffix: "IT Solutions",
      description:
        "From custom Next.js web platforms and Flutter mobile apps to automated workflows and cybersecurity audits, we engineer software that grows with your enterprise.",
      primaryCta: { label: "View Our Services", href: "/services" },
      secondaryCta: { label: "Explore Portfolio", href: "/portfolio" },
    },
  ],
  metrics: [
    { value: "150+", label: "Enterprise Deployments", highlight: true },
    { value: "45+", label: "White-Label Resellers", highlight: false },
    { value: "99.9%", label: "Cloud Infrastructure Uptime", highlight: false },
    { value: "24/7", label: "Engineering Support", highlight: false },
  ],
};

function parseMetricValue(raw) {
  const str = String(raw ?? "").trim();
  const match = str.match(/^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numStr, suffix] = match;
  const target = Number(numStr);
  const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
  return { prefix, target, decimals, suffix };
}

function AnimatedMetricValue({ value, highlight }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });
  const parsed = useMemo(() => parseMetricValue(value), [value]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed) return;
    if (!isInView) return;

    let frameId;
    const startValue = parsed.target >= 1 ? 1 : 0;
    const duration = 750;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = startValue + (parsed.target - startValue) * eased;
      const formatted =
        parsed.decimals > 0
          ? current.toFixed(parsed.decimals)
          : Math.round(current).toString();
      el.textContent = `${parsed.prefix}${formatted}${parsed.suffix}`;
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, parsed]);

  const initialText = parsed
    ? `${parsed.prefix}${(parsed.target >= 1 ? 1 : 0).toFixed(parsed.decimals)}${parsed.suffix}`
    : value;

  return (
    <motion.span
      ref={ref}
      initial={{ opacity: 0, scale: 0.92 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.3 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`font-headline text-2xl font-bold tabular-nums sm:text-3xl ${
        highlight ? "text-red-on-dark" : "text-dark-on-primary"
      }`}
    >
      {initialText}
    </motion.span>
  );
}

export default function HeroSection() {
  const { data } = useQuery({
    queryKey: ["heroContent"],
    queryFn: getHeroContent,
    staleTime: 60 * 1000,
  });

  const slides = data?.slides?.length ? data.slides : FALLBACK_HERO.slides;
  const metrics = data?.metrics?.length ? data.metrics : FALLBACK_HERO.metrics;

  return (
    <section className="relative w-full overflow-x-clip border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background">
      <TechBackground variant="hero" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <Swiper
          key={slides.length}
          modules={[Autoplay, Pagination, EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          speed={750}
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop={slides.length > 1}
          className="hero-swiper w-full overflow-hidden pb-12 [&_.swiper-pagination-bullet-active]:w-7 [&_.swiper-pagination-bullet-active]:rounded-full [&_.swiper-pagination-bullet-active]:bg-dark-primary [&_.swiper-pagination-bullet]:bg-dark-outline-variant [&_.swiper-pagination-bullet]:opacity-100"
        >
          {slides.map((slide, idx) => (
            <SwiperSlide key={`${slide.badge}-${idx}`} className="!w-full">
              <div className="mx-auto flex max-w-5xl flex-col items-center gap-5 px-1 py-2 text-center sm:gap-7 sm:py-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-dark-primary bg-dark-primary px-4 py-1.5 text-dark-on-primary shadow-xl">
                  <Sparkles size={15} className="shrink-0 text-red-on-dark" />
                  <span className="font-body text-[11px] font-bold uppercase tracking-[0.1em] text-dark-on-primary sm:text-xs">
                    {slide.badge}
                  </span>
                </div>

                <TypewriterHeading
                  as="h1"
                  immediate
                  speed={48}
                  text={`${slide.titlePrefix ? `${slide.titlePrefix} ` : ""}${slide.titleHighlight}${slide.titleSuffix ? ` ${slide.titleSuffix}` : ""}`}
                  highlight={slide.titleHighlight}
                  className="max-w-5xl text-balance font-headline text-[30px] font-extrabold leading-[1.12] tracking-tight text-dark-on-surface sm:text-5xl lg:text-[64px] lg:leading-[72px]"
                />

                <p className="max-w-2xl text-pretty font-body text-sm leading-relaxed text-dark-on-surface-variant sm:text-base lg:text-lg">
                  {slide.description}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:gap-4 sm:pt-2">
                  <Link
                    href={slide.primaryCta?.href || "#catalog"}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-dark-primary to-dark-secondary-container px-5 py-3 font-body text-sm font-semibold text-dark-on-primary shadow-xl transition-opacity hover:opacity-95 sm:px-6 sm:py-3.5"
                  >
                    <span>{slide.primaryCta?.label || "Explore"}</span>
                    <ArrowRight size={16} />
                  </Link>

                  <Link
                    href={slide.secondaryCta?.href || "/contact-section"}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-dark-outline-variant bg-dark-surface-container px-5 py-3 font-body text-sm font-semibold text-dark-on-surface shadow-md transition-colors hover:bg-dark-surface-container-high sm:px-6 sm:py-3.5"
                  >
                    <span>{slide.secondaryCta?.label || "Contact Us"}</span>
                  </Link>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Dark-Navy Glassmorphic Hero Metrics Bar */}
        <ScrollReveal direction="scale" delay={0.15}>
          <div className="mx-auto mt-4 grid w-full max-w-5xl grid-cols-2 gap-4 rounded-xl border border-dark-primary bg-gradient-to-r from-dark-secondary-container via-dark-primary to-dark-secondary-container p-4 shadow-2xl sm:p-6 lg:grid-cols-4">
            {metrics.map((metric, idx) => (
              <motion.div
                key={`${metric.label}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className={`flex flex-col items-center gap-1 px-2 py-2 text-center sm:px-4 ${
                  idx > 0 ? "lg:border-l lg:border-dark-on-primary/20" : ""
                }`}
              >
                <AnimatedMetricValue value={metric.value} highlight={metric.highlight} />
                <span className="font-body text-xs text-dark-on-primary-container sm:text-sm">
                  {metric.label}
                </span>
              </motion.div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
