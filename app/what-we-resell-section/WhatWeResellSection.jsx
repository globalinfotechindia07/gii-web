
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../services";
import Image from "next/image";

const FALLBACK_PROJECTS = [
  {
    id: "1",
    name: "Dronacharya ERP",
    subHeading: "School & Campus Management Suite",
    description:
      "Admissions, attendance, fees, examinations, and parent communication streamlined in one platform.",
    logoUrl: "images/ERP.jpeg",
    accentClass: "from-cyan-500 to-blue-600",
    cardTintClass:
      "from-[#0b2538] via-slate-900/95 to-slate-900/90 border-cyan-500/25",
  },
  {
    id: "2",
    name: "Dental Clinic Management",
    subHeading: "Appointments, Billing & Patient Records",
    description:
      "Manage patient appointments, treatment histories, prescriptions, and clinic billing smoothly.",
    logoUrl: "images/Dental Clinic.png",
    accentClass: "from-fuchsia-500 to-rose-500",
    cardTintClass:
      "from-slate-900/95 via-slate-900/90 to-[#1a102b]/80 border-white/10",
  },
  {
    id: "3",
    name: "Gram Panchayat Portal",
    subHeading: "Digital Citizen & Local Governance",
    description:
      "Track local records, schemes, notices, and citizen service requests with transparent workflows.",
    logoUrl: "images/gram-panchayat.png",
    accentClass: "from-emerald-400 to-teal-600",
    cardTintClass:
      "from-slate-900/95 via-slate-900/90 to-[#0b2421]/80 border-white/10",
  },
];

const CARD_ACCENTS = [
  {
    accentClass: "from-cyan-500 to-blue-600",
    cardTintClass:
      "from-[#0b2538] via-slate-900/95 to-slate-900/90 border-cyan-500/25",
  },
  {
    accentClass: "from-fuchsia-500 to-rose-500",
    cardTintClass:
      "from-slate-900/95 via-slate-900/90 to-[#1a102b]/80 border-white/10",
  },
  {
    accentClass: "from-emerald-400 to-teal-600",
    cardTintClass:
      "from-slate-900/95 via-slate-900/90 to-[#0b2421]/80 border-white/10",
  },
];

export default function WhatWeResellSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const { data } = useQuery({
    queryKey: ["publicResellProjects"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 12 }),
    retry: false,
  });

  const projects =
    Array.isArray(data?.items) && data.items.length > 0
      ? data.items
      : FALLBACK_PROJECTS;

  // Trigger animations when section enters the viewport
  useEffect(() => {
    const section = sectionRef.current;

    if (!section || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      id="what-we-resell"
      ref={sectionRef}
      className="w-full bg-[#030712] py-16 text-white sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div
          className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(35px)",
            transition: "opacity 700ms ease, transform 700ms ease",
          }}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
              Partner Catalog
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Our Products and Services
            </h2>
          </div>

          <Link
            href="/resell"
            className="inline-flex w-fit items-center rounded-xl border border-white/15 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/60 hover:bg-slate-800 hover:text-white"
          >
            View all & select projects
          </Link>
        </div>

        {/* Project Cards */}
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const palette = CARD_ACCENTS[index % CARD_ACCENTS.length];
            const accentClass = project.accentClass || palette.accentClass;
            const previewImage = project.images?.[0]?.url || project.logoUrl || project.logo || "/GII.png";
            const logoImage = project.logoUrl || project.logo || "/GII.png";

            return (
              <article
                key={project.id}
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible
                    ? "translateY(0) scale(1)"
                    : "translateY(45px) scale(0.97)",
                  transition: `opacity 650ms ease ${150 + index * 160}ms, transform 650ms ease ${150 + index * 160}ms`,
                }}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-xl shadow-black/30 transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-400/50 hover:shadow-[0_20px_45px_rgba(37,99,235,0.18)]"
              >
                {/* Top Preview Banner */}
                <Link href={`/resell/${project.id}`} className="relative block h-48 w-full overflow-hidden bg-slate-950">
                  <Image
                    src={previewImage}
                    alt={project.name || "Project preview"}
                    width={640}
                    height={360}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    {(project.categoryName || project.category?.name) && (
                      <span className="rounded-full border border-blue-400/30 bg-slate-950/80 px-3 py-1 text-[11px] font-semibold text-blue-200 backdrop-blur-md">
                        {project.categoryName || project.category?.name}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-4 flex items-center gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br p-0.5 shadow-lg ${accentClass}`}>
                      <Image
                        src={logoImage}
                        alt={project.name || "Project logo"}
                        width={96}
                        height={96}
                        unoptimized
                        className="h-full w-full rounded-[10px] bg-slate-950 object-cover"
                      />
                    </div>
                  </div>
                </Link>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <Link href={`/resell/${project.id}`} className="block">
                      <h3 className="text-xl font-bold leading-snug text-white transition group-hover:text-blue-300">
                        {project.name}
                      </h3>
                    </Link>

                    <p className="mt-1 text-xs font-medium text-blue-300/90 sm:text-sm">
                      {project.subHeading || project.categoryName || "Enterprise Solution"}
                    </p>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300/90">
                      {project.description || "Complete reseller-ready solution with brochure and demo."}
                    </p>

                    {(project.pricingModel || project.techStack) && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.pricingModel && (
                          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300">
                            {project.pricingModel}
                          </span>
                        )}
                        {project.techStack && (
                          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-400">
                            {project.techStack}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <Link
                      href={`/resell/${project.id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 active:scale-95"
                    >
                      <span>View & Resell</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-slate-300 underline-offset-4 transition hover:text-blue-300 hover:underline"
                      >
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
