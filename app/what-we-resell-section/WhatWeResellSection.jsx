"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../services";

const FALLBACK_PROJECTS = [
  {
    id: "dronacharya-erp",
    name: "Dronacharya ERP",
    subHeading: "School & Campus Management Suite",
    description:
      "Admissions, attendance, fees, examinations, and parent communication streamlined in one platform.",
    logoUrl: "images/ERP.jpeg",
    accentClass: "from-cyan-500 to-blue-600",
    cardTintClass: "from-[#0b2538] via-slate-900/95 to-slate-900/90 border-cyan-500/25",
  },
  {
    id: "dental-clinic-mgmt",
    name: "Dental Clinic Management",
    subHeading: "Appointments, Billing & Patient Records",
    description:
      "Manage patient appointments, treatment histories, prescriptions, and clinic billing smoothly.",
    logoUrl: "images/Dental Clinic.png",
    accentClass: "from-fuchsia-500 to-rose-500",
    cardTintClass: "from-slate-900/95 via-slate-900/90 to-[#1a102b]/80 border-white/10",
  },
  {
    id: "gram-panchayat-suite",
    name: "Gram Panchayat Portal",
    subHeading: "Digital Citizen & Local Governance",
    description:
      "Track local records, schemes, notices, and citizen service requests with transparent workflows.",
    logoUrl: "images/gram-panchayat.png",
    accentClass: "from-emerald-400 to-teal-600",
    cardTintClass: "from-slate-900/95 via-slate-900/90 to-[#0b2421]/80 border-white/10",
  },
];

const CARD_ACCENTS = [
  {
    accentClass: "from-cyan-500 to-blue-600",
    cardTintClass: "from-[#0b2538] via-slate-900/95 to-slate-900/90 border-cyan-500/25",
  },
  {
    accentClass: "from-fuchsia-500 to-rose-500",
    cardTintClass: "from-slate-900/95 via-slate-900/90 to-[#1a102b]/80 border-white/10",
  },
  {
    accentClass: "from-emerald-400 to-teal-600",
    cardTintClass: "from-slate-900/95 via-slate-900/90 to-[#0b2421]/80 border-white/10",
  },
];

export default function WhatWeResellSection() {
  const { data } = useQuery({
    queryKey: ["publicResellProjects"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 12 }),
    retry: false,
  });

  const projects =
    Array.isArray(data?.items) && data.items.length > 0 ? data.items : FALLBACK_PROJECTS;

  return (
    <section id="what-we-resell" className="w-full bg-[#030712] py-16 text-white sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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
            className="inline-flex w-fit items-center rounded-xl border border-white/15 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400/60 hover:bg-slate-800 hover:text-white"
          >
            View all & select projects
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => {
            const palette = CARD_ACCENTS[index % CARD_ACCENTS.length];
            const accentClass = project.accentClass || palette.accentClass;
            const cardTintClass = project.cardTintClass || palette.cardTintClass;

            return (
              <div
                key={project.id}
                className={`group flex h-full flex-col justify-between rounded-2xl border bg-gradient-to-br p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/50 hover:shadow-[0_14px_34px_rgba(37,99,235,0.14)] sm:p-7 ${cardTintClass}`}
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br p-0.5 shadow-md ${accentClass}`}
                    >
                      <img
                        src={project.logoUrl || project.logo || "/GII.jpeg"}
                        alt={project.name}
                        className="h-full w-full rounded-[10px] bg-slate-950 object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-bold leading-snug text-white">
                        {project.name}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-blue-300/90 sm:text-sm">
                        {project.subHeading || project.category?.name || "Enterprise Solution"}
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-slate-300/90">
                    {project.description ||
                      "Complete reseller-ready solution with brochure and demo."}
                  </p>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4">
                  <Link
                    href={`/resell/${project.id}`}
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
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