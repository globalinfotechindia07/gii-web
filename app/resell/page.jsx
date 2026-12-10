"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../services";
import Image from "next/image";
import { ArrowRight, CheckSquare } from "lucide-react";
import { useResellSelection } from "../../context/ResellSelectionContext";
import { StaggerGrid, StaggerItem, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

export default function ResellCatalogSelectPage() {
  const router = useRouter();
  const { selectedIds, isSelected, toggleProject } = useResellSelection();

  const { data, isPending } = useQuery({
    queryKey: ["publicResellProjects", "all"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 50 }),
    retry: false,
  });

  const projects = data?.items || [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-dark-surface py-12 text-dark-on-surface sm:py-16">
      <TechBackground variant="subtle" />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-dark-outline-variant pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="rounded-full bg-dark-primary px-3.5 py-1 font-body text-xs font-bold uppercase tracking-wider text-dark-on-primary">
              Partner Catalog
            </span>
            <TypewriterHeading
              as="h1"
              immediate
              speed={48}
              text="Choose Projects to Resell"
              highlight="Resell"
              className="mt-3 font-headline text-3xl font-extrabold text-dark-on-surface sm:text-4xl"
            />
            <WordReveal
              text="Select one or more ready-to-launch products to include in your reseller registration."
              className="mt-1.5 font-body text-sm text-dark-on-surface-variant"
            />
          </div>
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-5 py-3 font-body text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 sm:w-auto"
          >
            <CheckSquare size={16} />
            <span>Proceed to Register ({selectedIds.length})</span>
          </button>
        </div>

        {isPending ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-xl border border-dark-outline-variant bg-white" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => {
              const checked = isSelected(project.id);
              const previewImage =
                project.images?.[0]?.url || project.logoUrl || project.logo || "/GII.png";
              return (
                <StaggerItem key={project.id} index={idx} className="h-full">
                  <article
                    onClick={() => router.push(`/resell/${project.id}`)}
                    className={`flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border bg-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${
                      checked ? "border-dark-primary ring-2 ring-dark-primary/20" : "border-dark-outline-variant hover:border-dark-primary"
                    }`}
                  >
                  <div>
                    <div className="relative h-44 overflow-hidden bg-slate-100">
                      <Image
                        src={previewImage}
                        alt={project.name}
                        width={640}
                        height={360}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                      {project.categoryName && (
                        <span className="absolute left-3 top-3 rounded-full bg-dark-primary/90 px-3 py-1 font-body text-xs font-bold text-white shadow-sm">
                          {project.categoryName}
                        </span>
                      )}
                      <label
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-3 top-3 flex cursor-pointer items-center gap-2 rounded-lg border border-dark-outline-variant bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-dark-on-surface shadow-sm"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProject(project.id)}
                          className="h-4 w-4 accent-dark-primary"
                        />
                        <span>Select</span>
                      </label>
                    </div>

                    <div className="p-5">
                      <h2 className="font-headline text-xl font-bold text-dark-on-surface">
                        {project.name}
                      </h2>
                      <p className="mt-1 font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                        {project.subHeading || "Reseller Solution"}
                      </p>
                      <p className="mt-2.5 line-clamp-3 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-dark-outline-variant/50 bg-dark-surface px-5 py-3.5">
                    <Link
                      href={`/resell/${project.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-dark-primary hover:text-brand-red"
                    >
                      <span>View Full Details</span>
                      <ArrowRight size={15} />
                    </Link>
                    {project.pricingModel && (
                      <span className="font-mono text-xs text-dark-on-surface-variant">
                        {project.pricingModel}
                      </span>
                    )}
                  </div>
                </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>
    </main>
  );
}
