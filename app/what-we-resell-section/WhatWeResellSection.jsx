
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
              What We Resell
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const palette = CARD_ACCENTS[index % CARD_ACCENTS.length];

            const accentClass = project.accentClass || palette.accentClass;
            const cardTintClass =
              project.cardTintClass || palette.cardTintClass;

            return (
              <div
                key={project.id}
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible
                    ? "translateY(0) scale(1)"
                    : "translateY(45px) scale(0.97)",
                  transition: `opacity 650ms ease ${
                    150 + index * 180
                  }ms, transform 650ms ease ${
                    150 + index * 180
                  }ms`,
                }}
                className={`group flex h-full flex-col justify-between rounded-2xl border bg-gradient-to-br p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:shadow-[0_14px_34px_rgba(37,99,235,0.14)] sm:p-7 ${cardTintClass}`}
              >
                <div>
                  {/* Project Logo and Title */}
                  <div className="flex items-start gap-4">
                    <div
                     className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br p-0.5 shadow-md ${accentClass}`}>
                      <Image src={project.logoUrl || project.logo || "/GII.jpeg"} alt={project.name  || "Project logo"}
                      width={48}
                      height={48}
                      className="h-full w-full rounded-[10px] bg-slate-950 object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3
                        className="text-xl font-bold leading-snug text-white transition-all duration-500"
                        style={{
                          opacity: isVisible ? 1 : 0,
                          transform: isVisible
                            ? "translateY(0)"
                            : "translateY(12px)",
                          transitionDelay: `${300 + index * 180}ms`,
                        }}
                      >
                        {project.name}
                      </h3>

                      <p
                        className="mt-0.5 text-xs font-medium text-blue-300/90 transition-all duration-500 sm:text-sm"
                        style={{
                          opacity: isVisible ? 1 : 0,
                          transform: isVisible
                            ? "translateY(0)"
                            : "translateY(12px)",
                          transitionDelay: `${400 + index * 180}ms`,
                        }}
                      >
                        {project.subHeading ||
                          project.category?.name ||
                          "Enterprise Solution"}
                      </p>
                    </div>
                  </div>

                  {/* Project Description */}
                  <p
                    className="mt-5 text-sm leading-relaxed text-slate-300/90 transition-all duration-500"
                    style={{
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible
                        ? "translateY(0)"
                        : "translateY(15px)",
                      transitionDelay: `${500 + index * 180}ms`,
                    }}
                  >
                    {project.description ||
                      "Complete reseller-ready solution with brochure and demo."}
                  </p>
                </div>

                {/* Resell Button */}
                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4">
                  <Link
                    href={`/resell/${project.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-lg hover:shadow-blue-500/20 active:scale-95"
                  >
                    Resell
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
