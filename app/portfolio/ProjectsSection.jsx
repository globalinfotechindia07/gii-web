"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "../components/ScrollReveal";

import "swiper/css";
import "swiper/css/pagination";

const PORTFOLIO_PROJECTS = [
  {
    id: "dronacharya",
    title: "Dronacharya ERP",
    tag: "Education ERP",
    image: "/images/ERP.jpeg",
    description:
      "Complete school & campus management suite covering admissions, attendance, fees, exams, and parent communication.",
    href: "/dronacharyaerp",
  },
  {
    id: "ccrm",
    title: "CCRMS Platform",
    tag: "Enterprise CRM",
    image: "/images/CCRMS.jpeg",
    description:
      "Customer & complaint relationship management system built for rapid ticket resolution and analytics.",
    href: "/ccrm",
  },
  {
    id: "dental",
    title: "Dental Clinic Management",
    tag: "Healthcare",
    image: "/images/Dental Clinic.png",
    description:
      "Appointments, dental charts, prescriptions, and GST-ready billing for single clinics and multi-chair chains.",
    href: "/dentalclinicmanagement",
  },
  {
    id: "grampanchayat",
    title: "Gram Panchayat Portal",
    tag: "GovTech",
    image: "/images/gram-panchayat.png",
    description:
      "Digital citizen service portal for local governance, scheme tracking, public notices, and village records.",
    href: "/grampanchayat",
  },
  {
    id: "shubhlabh",
    title: "Shubh-Labh Finance",
    tag: "FinTech",
    image: "/images/Shubh-Labh Finance.png",
    description:
      "Loan management, EMI tracking, and automated collection workflows for microfinance & NBFC teams.",
    href: "/shubhlabhfinance",
  },
  {
    id: "sarthi",
    title: "Sarthi NGO",
    tag: "Social Impact",
    image: "/images/sarthi-logo.png",
    description:
      "Volunteer coordination, donor transparency, and impact reporting portal for non-profit initiatives.",
    href: "/sarthingo",
  },
  {
    id: "replete",
    title: "Replete",
    tag: "Web & Mobile",
    image: "/images/replete.png",
    description:
      "Modern digital commerce and service platform engineered for speed, reliability, and mobile responsiveness.",
    href: "/replete",
  },
  {
    id: "kshitija",
    title: "Kshitija Wadatkar",
    tag: "Brand & Web",
    image: "/images/Kshitij.png",
    description:
      "Custom personal brand & portfolio experience designed with clean typography and high-conversion layouts.",
    href: "/kshitijawadatkar",
  },
];

export const ProjectsSection = () => {
  return (
    <section className="bg-dark-surface py-16 lg:py-20">
      <ScrollReveal direction="scale" className="mx-auto max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={24}
          autoplay={{ delay: 3000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          loop
          breakpoints={{
            0: { slidesPerView: 1 },
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-12 [&_.swiper-pagination-bullet-active]:w-7 [&_.swiper-pagination-bullet-active]:rounded-full [&_.swiper-pagination-bullet-active]:bg-dark-primary [&_.swiper-pagination-bullet]:bg-dark-outline-variant [&_.swiper-pagination-bullet]:opacity-100"
        >
          {PORTFOLIO_PROJECTS.map((project) => (
            <SwiperSlide key={project.id} className="h-auto">
              <article className="flex h-full flex-col justify-between overflow-hidden rounded-xl border border-dark-outline-variant bg-white shadow-md transition hover:border-dark-primary">
                <div>
                  <div className="relative h-48 overflow-hidden bg-slate-100">
                    <Image
                      src={project.image}
                      alt={project.title}
                      width={640}
                      height={360}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-dark-primary/90 px-3 py-1 font-body text-xs font-bold text-white shadow-sm">
                      {project.tag}
                    </span>
                  </div>
                  <div className="p-6">
                    <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                      {project.title}
                    </h2>
                    <p className="mt-2 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {project.description}
                    </p>
                  </div>
                </div>
                <div className="border-t border-dark-outline-variant/50 bg-dark-surface px-6 py-4">
                  <Link
                    href={project.href}
                    className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-dark-primary hover:text-brand-red"
                  >
                    <span>View Case Study</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </ScrollReveal>
    </section>
  );
};
