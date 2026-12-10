"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { apiGet } from "../../services";
import { ScrollReveal, StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const FALLBACK_PROJECTS = [
  {
    id: "1",
    name: "Dental Clinic Management",
    categoryName: "Healthcare",
    subHeading: "Complete Dental & Patient Suite",
    description:
      "End-to-end dental practice platform for single clinics and multi-chair chains with records, billing, and follow-ups.",
    pricingModel: "Annual Subscription",
    techStack: "Next.js · MongoDB",
    logoUrl: "/images/Dental Clinic.png",
  },
  {
    id: "2",
    name: "School Management System",
    categoryName: "Education",
    subHeading: "Complete School ERP",
    description:
      "Manage student admissions, attendance, timetables, fee collection, and parent portals from one unified dashboard.",
    pricingModel: "Annual / Lifetime",
    techStack: "Next.js · Cloud ERP",
    logoUrl: "/images/ERP.jpeg",
  },
  {
    id: "3",
    name: "Business ERP",
    categoryName: "Enterprise",
    subHeading: "Business Management Solution",
    description:
      "Manage business operations, billing workflows, team productivity, and client reporting at scale.",
    pricingModel: "SaaS License",
    techStack: "React · Node.js",
    logoUrl: "/images/gram-panchayat.png",
  },
];

export default function WhatWeResellSection() {
  const [slideIndex, setSlideIndex] = useState(0);

  const { data } = useQuery({
    queryKey: ["publicResellProjects"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 12 }),
    retry: false,
  });

  const projects =
    Array.isArray(data?.items) && data.items.length > 0 ? data.items : FALLBACK_PROJECTS;

  const perSlide = 3;
  const totalSlides = Math.max(1, Math.ceil(projects.length / perSlide));
  const safeSlide = slideIndex % totalSlides;
  const visibleProjects = projects.slice(safeSlide * perSlide, safeSlide * perSlide + perSlide);

  return (
    <section
      id="catalog"
      className="relative overflow-hidden border-y border-dark-outline-variant bg-dark-background py-20 lg:py-24"
    >
      <TechBackground variant="subtle" />
      <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-10 px-3 sm:px-5 lg:px-6">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <span className="font-body text-xs font-bold uppercase tracking-[0.1em] text-brand-red">
                Partner Catalog
              </span>
              <TypewriterHeading
                text="Our Products & Services"
                highlight="& Services"
                className="text-balance font-headline text-3xl font-bold text-dark-on-surface md:text-5xl md:leading-[54px]"
              />
              <WordReveal
                text="Ready-to-deploy white-label SaaS platforms you can launch or resell to your clients immediately."
                className="max-w-xl font-body text-sm text-dark-on-surface-variant sm:text-base"
              />
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/resell"
                className="inline-flex items-center gap-2 rounded-md bg-dark-primary px-4 py-2.5 font-body text-sm font-semibold text-dark-on-primary shadow-md transition-colors hover:bg-dark-primary-container"
              >
                <span>View all &amp; select projects</span>
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Product Cards Grid / Carousel */}
        <StaggerGrid className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, idx) => {
            const previewImage =
              project.images?.[0]?.url || project.logoUrl || project.logo || "/GII.png";

            return (
              <StaggerItem key={project.id} index={idx} className="h-full">
                <article className="flex h-full flex-col justify-between overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface-container shadow-lg transition-colors duration-150 hover:border-dark-primary">
                <div>
                  <Link
                    href={`/resell/${project.id}`}
                    className="relative block h-48 overflow-hidden bg-dark-surface-container-low"
                  >
                    <Image
                      src={previewImage}
                      alt={project.name || "Project preview"}
                      width={640}
                      height={360}
                      unoptimized
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
                    {(project.categoryName || project.category?.name) && (
                      <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-dark-primary/90 px-3 py-1 font-body text-xs font-bold text-white shadow-md backdrop-blur-md">
                        {project.categoryName || project.category?.name}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-col gap-3 p-6">
                    <header>
                      <Link href={`/resell/${project.id}`}>
                        <h3 className="font-headline text-[22px] font-bold leading-7 text-dark-on-surface transition-colors hover:text-dark-primary">
                          {project.name}
                        </h3>
                      </Link>
                      <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                        {project.subHeading || project.categoryName || "Enterprise Solution"}
                      </p>
                    </header>

                    <p className="line-clamp-3 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {project.description ||
                        "Complete reseller-ready solution with brochure and demo."}
                    </p>

                    {(project.pricingModel || project.techStack) && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {project.pricingModel && (
                          <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-high px-2.5 py-1 font-mono text-xs text-dark-on-surface">
                            {project.pricingModel}
                          </span>
                        )}
                        {project.techStack && (
                          <span className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-high px-2.5 py-1 font-mono text-xs text-dark-on-surface">
                            {project.techStack}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-4 border-t border-dark-outline-variant/50 bg-dark-surface-container-low/70 px-6 py-4">
                  <Link
                    href={`/resell/${project.id}`}
                    className="inline-flex items-center gap-1.5 rounded-md bg-dark-primary px-4 py-2 font-body text-sm font-semibold text-dark-on-primary transition-colors hover:bg-dark-primary-container"
                  >
                    <span>View &amp; Resell</span>
                    <ArrowRight size={15} />
                  </Link>
                  {project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-body text-sm font-semibold text-dark-primary transition-colors hover:text-brand-red"
                    >
                      Live Demo
                    </a>
                  ) : (
                    <Link
                      href={`/resell/${project.id}`}
                      className="font-body text-sm font-semibold text-dark-primary transition-colors hover:text-brand-red"
                    >
                      Details
                    </Link>
                  )}
                </footer>
              </article>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* Carousel Controls */}
        {totalSlides > 1 && (
          <div className="flex items-center justify-between gap-4">
            <div role="group" aria-label="Slide controls" className="flex items-center gap-2">
              {Array.from({ length: totalSlides }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  aria-current={idx === safeSlide ? "true" : "false"}
                  onClick={() => setSlideIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeSlide
                      ? "w-8 bg-dark-primary"
                      : "w-2 bg-dark-outline-variant hover:bg-dark-primary/70"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary"
              >
                <ArrowLeft size={17} />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setSlideIndex((prev) => (prev + 1) % totalSlides)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface shadow-sm transition-colors hover:border-dark-primary hover:bg-dark-primary hover:text-dark-on-primary"
              >
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
