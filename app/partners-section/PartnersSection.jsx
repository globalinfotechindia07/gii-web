"use client";

import { useQuery } from "@tanstack/react-query";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { getLandingImageUrl, getPartnersSection } from "../../services";
import { getLandingIcon } from "../components/LandingIcons";
import { ScrollReveal, TypewriterHeading, WordReveal } from "../components/ScrollReveal";

import "swiper/css";
import "swiper/css/pagination";

const FALLBACK_DATA = {
  badge: "Trusted Partnerships",
  title: "Powering Industry Leaders",
  highlight: "Industry Leaders",
  description:
    "From innovative NGOs to global tech ventures, we help diverse organizations modernize their digital capabilities.",
  certTitle: "Certified Enterprise Partner",
  certSubtitle: "Authorized to deploy high-scale solutions worldwide",
  partners: [
    { name: "Global Infotech", iconName: "Building2", imageUrl: "" },
    { name: "Kanu Ventures", iconName: "Landmark", imageUrl: "" },
    { name: "GIBC UK", iconName: "Globe", imageUrl: "" },
    { name: "Felix-ITs", iconName: "Terminal", imageUrl: "" },
    { name: "Sarthi", iconName: "Handshake", imageUrl: "" },
    { name: "CloudBridge India", iconName: "Cloud", imageUrl: "" },
    { name: "MedCore Clinics", iconName: "Stethoscope", imageUrl: "" },
    { name: "VidyaNet Group", iconName: "School", imageUrl: "" },
    { name: "BharatMart Retail", iconName: "Store", imageUrl: "" },
    { name: "AegisFin Systems", iconName: "ShieldCheck", imageUrl: "" },
  ],
};

export default function PartnersSection() {
  const { data } = useQuery({
    queryKey: ["partnersContent"],
    queryFn: getPartnersSection,
    staleTime: 60 * 1000,
  });

  const section = data?.partners?.length ? data : FALLBACK_DATA;
  const partners = section.partners;

  return (
    <section className="overflow-x-clip border-t border-dark-outline-variant bg-dark-background py-20 lg:py-24">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <span className="rounded-full bg-dark-primary px-3.5 py-1 font-body text-xs font-bold uppercase tracking-wider text-dark-on-primary shadow-md">
              {section.badge}
            </span>
            <TypewriterHeading
              text={section.title}
              highlight={section.highlight}
              className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
            />
            <WordReveal
              text={section.description}
              className="font-body text-sm text-dark-on-surface-variant sm:text-base"
            />
          </div>
        </ScrollReveal>

        {/* Partner Logo Swiper */}
        <div className="flex flex-col gap-6">
          <Swiper
            key={partners.length}
            modules={[Autoplay, Navigation, Pagination]}
            slidesPerView={2}
            spaceBetween={16}
            speed={650}
            grabCursor
            loop={partners.length > 5}
            autoplay={{
              delay: 3200,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            navigation={{
              prevEl: ".partner-prev",
              nextEl: ".partner-next",
            }}
            pagination={{
              el: ".partner-pagination",
              clickable: true,
            }}
            breakpoints={{
              640: { slidesPerView: 3 },
              1024: { slidesPerView: 5 },
            }}
            className="w-full overflow-hidden !pb-2"
          >
            {partners.map((partner, idx) => {
              const Icon = getLandingIcon(partner.iconName, "Building2");
              const imgSrc = getLandingImageUrl(partner.imageUrl);
              return (
                <SwiperSlide key={`${partner.name}-${idx}`} className="!h-auto">
                  <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container p-5 text-center shadow-md transition-all hover:-translate-y-0.5 hover:border-dark-primary">
                    {imgSrc ? (
                      <img
                        src={imgSrc}
                        alt={partner.name}
                        className="h-10 w-auto max-w-[110px] object-contain"
                      />
                    ) : (
                      <Icon size={28} className="text-dark-primary" />
                    )}
                    <span className="font-headline text-base font-semibold text-dark-on-surface">
                      {partner.name}
                    </span>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous partners"
              className="partner-prev inline-flex h-9 w-9 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:bg-dark-primary hover:text-dark-on-primary"
            >
              <ChevronLeft size={17} />
            </button>
            <div className="partner-pagination flex !w-auto items-center gap-2 [&_.swiper-pagination-bullet-active]:!w-6 [&_.swiper-pagination-bullet-active]:!rounded-full [&_.swiper-pagination-bullet-active]:!bg-dark-primary [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:cursor-pointer [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:bg-dark-outline-variant [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all" />
            <button
              type="button"
              aria-label="Next partners"
              className="partner-next inline-flex h-9 w-9 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:bg-dark-primary hover:text-dark-on-primary"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>

        {/* Certified Enterprise Partner Badge */}
        <ScrollReveal direction="scale" className="mx-auto">
          <div className="inline-flex items-center gap-4 rounded-xl border border-dark-primary bg-gradient-to-r from-dark-secondary-container to-dark-primary px-6 py-4 shadow-xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dark-on-primary/30 bg-dark-on-primary/15 text-dark-on-primary">
              <BadgeCheck size={22} />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-base font-semibold text-dark-on-primary">
                {section.certTitle}
              </span>
              <span className="font-body text-sm text-dark-on-primary-container">
                {section.certSubtitle}
              </span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
