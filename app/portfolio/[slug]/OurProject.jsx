
"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Loader2 } from "lucide-react";

import { getPortfolioProjectBySlug, getPortfolioImageUrl } from "../../../services";

function OurProject() {
  const params = useParams();
  const slug = params.slug;

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["portfolioProject", slug],
    queryFn: () => getPortfolioProjectBySlug(slug),
    enabled: Boolean(slug),
  });

  const project = data?.data;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#050816] text-gray-300">
        <Loader2 className="mr-3 animate-spin" size={22} />
        Loading project...
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#050816] px-6 text-center">
        <h1 className="text-3xl font-bold text-white">
          Project Not Found
        </h1>

        <p className="mt-3 text-gray-400">
          This project is unavailable or may have been removed.
        </p>

        <Link
          href="/portfolio"
          className="mt-6 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#050816] px-5 py-16 text-gray-300 sm:px-8 lg:px-16">

      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <Link
          href="/portfolio"
          className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-blue-400 transition hover:text-blue-300"
        >
          <ArrowLeft size={18} />
          Back to Portfolio
        </Link>

        {/* Project Content */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Project Image */}
          <div className="flex min-h-[280px] items-center justify-center rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#0B0F2A] to-[#1a1d45] p-8 sm:min-h-[400px]">
            <img
              src={getPortfolioImageUrl(project.image)}
              alt={project.title}
              className="max-h-[350px] w-full object-contain"
            />
          </div>

          {/* Project Details */}
          <div>
            <span className="inline-block rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs font-semibold tracking-widest text-blue-400">
              {project.tag}
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {project.title}
            </h1>

            <p className="mt-6 text-base leading-8 text-gray-400 sm:text-lg">
              {project.description}
            </p>

            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Visit Project
                <ExternalLink size={17} />
              </a>
            )}
          </div>

        </div>
      </div>
    </main>
  );
}

export default OurProject;
