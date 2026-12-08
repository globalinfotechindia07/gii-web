"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../services";
import Image from "next/image";
import { useResellSelection } from "../../context/ResellSelectionContext";

export default function ResellCatalogSelectPage() {
  const router = useRouter();
  const { selectedIds, isSelected, toggleProject } = useResellSelection();

  const { data } = useQuery({
    queryKey: ["publicResellProjects", "all"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 50 }),
    retry: false,
  });

  const projects = data?.items || [];

  console.log(
  "PUBLIC PROJECT API RESPONSE:",
  projects.map((project) => ({
    id: project.id,
    name: project.name,
    slug: project.slug,
    productId: project.productId,
  }))
);

  return (
    <main className="min-h-screen bg-slate-950 py-10 text-white sm:py-14">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Select Projects
            </p>
            <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Choose Projects to Resell</h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/register")}
            className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 sm:w-auto"
          >
            Proceed to Register ({selectedIds.length})
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Image
                      src={project.logoUrl || project.logo || "/GII.png"}
                      alt={project.name}
                       width={120}
                       height={120}
                      className="h-11 w-11 rounded-lg border border-white/10 object-cover bg-slate-950"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate font-bold text-white">{project.name}</h2>
                      <p className="truncate text-xs text-blue-300">
                        {project.subHeading || "Reseller Solution"}
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isSelected(project.id)}
                    onChange={() => toggleProject(project.id)}
                    className="mt-1 h-4 w-4 accent-blue-500"
                  />
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-slate-300">
                  {project.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10">
                <Link
                  href={`/resell/${project.id}`}
                  className="text-xs font-medium text-blue-300 hover:underline"
                >
                  View details & brochure →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}