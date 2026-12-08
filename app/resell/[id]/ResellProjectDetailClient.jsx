"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "../../../services";
import Image from "next/image";
import { useResellSelection } from "../../../context/ResellSelectionContext";

const FALLBACK_PROJECTS = [
  {
    id: "dronacharya-erp",
    name: "Dronacharya ERP",
    subHeading: "School & Campus Management Suite",
    description:
      "Admissions, attendance, fees, examinations, and parent communication streamlined in one platform.",
    highlights: [
      "Student admissions, ID generation & fee collection",
      "Automated attendance & exam result reports",
      "Parent & teacher communication portal",
    ],
    logoUrl: "/images/ERP.jpeg",
    brochureUrl: "",
    demoUrl: "",
    documents: [],
  },
  {
    id: "dental-clinic-mgmt",
    name: "Dental Clinic Management",
    subHeading: "Appointments, Billing & Patient Records",
    description:
      "Manage patient appointments, treatment histories, prescriptions, and clinic billing smoothly.",
    highlights: [
      "Chair & doctor appointment scheduling",
      "Dental chart, treatment history & prescriptions",
      "GST-ready invoicing & payment tracking",
    ],
    logoUrl: "/images/Dental%20Clinic.png",
    brochureUrl: "",
    demoUrl: "",
    documents: [],
  },
  {
    id: "gram-panchayat-suite",
    name: "Gram Panchayat Portal",
    subHeading: "Digital Citizen & Local Governance",
    description:
      "Track local records, schemes, notices, and citizen service requests with transparent workflows.",
    highlights: [
      "Citizen service applications & status tracking",
      "Scheme updates, circulars & public notices",
      "Village record & administrative reporting",
    ],
    logoUrl: "/images/gram-panchayat.png",
    brochureUrl: "",
    demoUrl: "",
    documents: [],
  },
];

function getSafeImageSrc(src) {
  if (!src) return "/images/ERP.jpeg";

  try {
    return encodeURI(decodeURI(src));
  } catch {
    return encodeURI(src);
  }
}

function normalizeProjectName(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getProjectList(response) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) {
    return response.items;
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items;
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  if (Array.isArray(response?.data?.data?.items)) {
    return response.data.data.items;
  }

  return [];
}

export default function ResellProjectDetailClient({ id }) {
  const router = useRouter();

  const { selectedIds, isSelected, toggleProject } =
    useResellSelection();

  const [showMoreProjects, setShowMoreProjects] = useState(false);

  const projectId = Number(id);

  const isNumericProjectId =
    Number.isInteger(projectId) && projectId > 0;

  // Fetch project details for numeric URLs.
  const projectQuery = useQuery({
    queryKey: ["publicResellProjectDetail", projectId],
    queryFn: () =>
      apiGet(`/public/resell-projects/${projectId}`),
    enabled: isNumericProjectId,
    retry: false,
  });

  // Fetch all public reseller projects.
  const allProjectsQuery = useQuery({
    queryKey: ["publicResellProjectsAll"],
    queryFn: () =>
      apiGet("/public/resell-projects", {
        page: 1,
        limit: 50,
      }),
    retry: false,
  });

  const allProjects = getProjectList(allProjectsQuery.data);

  // Match fallback slug with its project name.
  const fallbackMatch = FALLBACK_PROJECTS.find(
    (item) =>
      normalizeProjectName(item.id) ===
        normalizeProjectName(id) ||
      normalizeProjectName(item.name) ===
        normalizeProjectName(id)
  );

  // Match current project using:
  // 1. Numeric database ID
  // 2. URL slug
  // 3. Fallback project name
  const currentApiProject = allProjects.find((item) => {
    const sameDatabaseId =
      isNumericProjectId &&
      Number(item.id) === projectId;

    const sameUrlSlug =
      normalizeProjectName(item.name) ===
      normalizeProjectName(id);

    const sameFallbackName =
      fallbackMatch &&
      normalizeProjectName(item.name) ===
        normalizeProjectName(fallbackMatch.name);

    return (
      sameDatabaseId ||
      sameUrlSlug ||
      sameFallbackName
    );
  });

  const detailResponse = projectQuery.data;

  const detailProject =
    detailResponse?.item ||
    detailResponse?.data?.item ||
    detailResponse?.data ||
    detailResponse;

  // Use API details first, fallback only for display.
  const project = {
    ...(fallbackMatch || {}),
    ...(currentApiProject || {}),
    ...(detailProject?.id ? detailProject : {}),
  };

  // Actual numeric database ID.
  const currentProjectDatabaseId = Number(
    currentApiProject?.id ||
      detailProject?.id ||
      (isNumericProjectId ? projectId : NaN)
  );

  const hasValidCurrentProjectId =
    Number.isInteger(currentProjectDatabaseId) &&
    currentProjectDatabaseId > 0;

  // Exclude current project from More Projects.
  const currentProjectName = normalizeProjectName(
    currentApiProject?.name ||
      fallbackMatch?.name ||
      project.name
  );

  const otherProjects = allProjects.filter((item) => {
    const itemId = Number(item.id);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return false;
    }

    const sameId =
      hasValidCurrentProjectId &&
      itemId === currentProjectDatabaseId;

    const sameName =
      normalizeProjectName(item.name) ===
      currentProjectName;

    return !sameId && !sameName;
  });

  const validSelectedCount = selectedIds.filter((selectedId) => {
    const numericId = Number(selectedId);

    return Number.isInteger(numericId) && numericId > 0;
  }).length;

  const handleContinue = () => {
    if (validSelectedCount === 0) {
      alert("Please select at least one project before registration.");
      return;
    }

    router.push("/register");
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#030712] py-8 text-white sm:py-12 lg:py-14">

      <div className="w-full max-w-none px-4 sm:px-6 lg:px-10 xl:px-14">

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <Link
            href="/"
            className="w-fit text-sm font-medium text-blue-300 hover:underline"
          >
            ← Back to Home
          </Link>

          <span className="w-fit rounded-full border border-blue-500/30 bg-blue-950/70 px-3.5 py-1.5 text-xs font-semibold text-blue-300">
            Selected for Resell: {validSelectedCount}
          </span>

        </div>

        {/* Primary Project Detail Card */}

        <div className="w-full rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-xl sm:p-6 md:p-8 lg:p-10">

          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">

            <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950 p-1 sm:h-14 sm:w-14">

                <Image
                  src={getSafeImageSrc(project.logoUrl || project.logo)}
                  alt={project.name || "Project"}
                  width={120}
                  height={120}
                  className="h-full w-full rounded-lg object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />

              </div>

              <div className="min-w-0">

                <p className="truncate text-xs font-bold uppercase tracking-widest text-blue-400">
                  {project.subHeading || "Project Details"}
                </p>

                <h1 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl lg:text-3xl">
                  {project.name || "Project"}
                </h1>

              </div>

            </div>

            <label
              className={`flex w-full items-center justify-center gap-3 rounded-xl border border-blue-400/40 bg-blue-950/35 px-4 py-3 text-sm font-semibold text-white transition sm:w-auto sm:justify-start ${
                hasValidCurrentProjectId
                  ? "cursor-pointer hover:border-blue-400"
                  : "cursor-not-allowed opacity-50"
              }`}
            >

              <input
                type="checkbox"
                checked={
                  hasValidCurrentProjectId
                    ? isSelected(currentProjectDatabaseId)
                    : false
                }
                disabled={!hasValidCurrentProjectId}
                onChange={() =>
                  toggleProject(currentProjectDatabaseId)
                }
                className="h-4 w-4 accent-blue-500"
              />

              <span>Select this project</span>

            </label>

          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">

            <div className="min-w-0 space-y-6 lg:col-span-8">

              <div>

                <h2 className="text-base font-semibold text-white">
                  Complete Project Details
                </h2>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                  {project.description}
                </p>

              </div>

              {Array.isArray(project.highlights) &&
                project.highlights.length > 0 && (

                  <div>

                    <h2 className="text-base font-semibold text-white">
                      Key Modules & Features
                    </h2>

                    <ul className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">

                      {project.highlights.map((point, idx) => (

                        <li
                          key={idx}
                          className="flex items-start gap-2.5 rounded-lg border border-white/5 bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-300"
                        >

                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />

                          <span className="break-words">
                            {point}
                          </span>

                        </li>

                      ))}

                    </ul>

                  </div>

                )}

            </div>

            <div className="min-w-0 rounded-xl border border-white/10 bg-slate-950/80 p-4 sm:p-5 lg:col-span-4">

              <h2 className="text-base font-semibold text-white">
                Brochure & Resources
              </h2>

              <div className="mt-3 space-y-2.5">

                {project.brochureUrl && (

                  <a
                    href={project.brochureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center rounded-lg border border-blue-500/40 bg-blue-950/30 px-4 py-2.5 text-sm font-medium text-blue-300 transition hover:bg-blue-950/50"
                  >
                    Download / View Brochure
                  </a>

                )}

                {project.demoUrl && (

                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center rounded-lg border border-white/15 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-blue-400"
                  >
                    Open Live Demo
                  </a>

                )}

                {(project.documents || []).map((doc) => (

                  <div
                    key={doc.id || doc.title}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-900 px-3.5 py-2.5 text-sm"
                  >

                    <span className="min-w-0 truncate">
                      {doc.title}
                    </span>

                    {doc.url && (

                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 text-xs font-medium text-blue-300 underline"
                      >
                        Open
                      </a>

                    )}

                  </div>

                ))}

                {!project.brochureUrl &&
                  !project.demoUrl &&
                  !(project.documents || []).length && (

                    <p className="text-xs leading-6 text-slate-400">
                      Brochure, demo links, and full documentation will be available in your reseller dashboard after registration.
                    </p>

                  )}

              </div>

            </div>

          </div>

          {/* Bottom Actions */}

          <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">

            <button
              type="button"
              onClick={() =>
                setShowMoreProjects((prev) => !prev)
              }
              className="w-full rounded-lg border border-white/15 bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-blue-400 sm:w-auto"
            >
              {showMoreProjects
                ? "Hide other projects"
                : "Add more projects here"}
            </button>

            <button
              type="button"
              onClick={handleContinue}
              className="w-full rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 sm:w-auto"
            >
              Continue to Register ({validSelectedCount})
            </button>

          </div>

          {/* More Projects */}

          {showMoreProjects && (

            <div className="mt-8 w-full rounded-2xl border border-white/10 bg-slate-950/90 p-4 sm:p-6 lg:p-8">

              <div className="mb-5 flex flex-col justify-between gap-2 md:flex-row md:items-center">

                <div>

                  <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
                    Additional Resell Catalog
                  </p>

                  <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
                    More Projects Details & Selection
                  </h3>

                </div>

                <span className="text-xs text-slate-400">
                  Check any project card below to include it in your registration
                </span>

              </div>

              {allProjectsQuery.isLoading && (

                <p className="text-sm text-slate-400">
                  Loading more projects...
                </p>

              )}

              {allProjectsQuery.isError && (

                <p className="text-sm text-red-400">
                  Unable to load projects. Please check the backend API.
                </p>

              )}

              {!allProjectsQuery.isLoading &&
                !allProjectsQuery.isError && (

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

                    {otherProjects.map((item) => {

                      const itemId = Number(item.id);

                      const checked = isSelected(itemId);

                      return (

                        <div
                          key={itemId}
                          className={`flex h-full min-w-0 flex-col justify-between rounded-2xl border p-4 transition sm:p-6 ${
                            checked
                              ? "border-blue-400 bg-blue-950/25"
                              : "border-white/10 bg-slate-900/90 hover:border-white/20"
                          }`}
                        >

                          <div>

                            <div className="flex flex-col gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start sm:justify-between">

                              <div className="flex min-w-0 items-center gap-3.5">

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-950 p-1">

                                  <Image
                                    src={getSafeImageSrc(item.logoUrl || item.logo)}
                                    alt={item.name}
                                    width={48}
                                    height={48}
                                    className="h-full w-full rounded-lg object-contain"
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                    }}
                                  />

                                </div>

                                <div className="min-w-0">

                                  <h4 className="break-words text-base font-bold text-white sm:text-lg">
                                    {item.name}
                                  </h4>

                                  <p className="truncate text-xs font-medium text-blue-300">
                                    {item.subHeading || "Reseller Solution"}
                                  </p>

                                </div>

                              </div>

                              <label className="flex w-fit shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:border-blue-400">

                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleProject(itemId)}
                                  className="h-4 w-4 accent-blue-500"
                                />

                                <span>Select</span>

                              </label>

                            </div>

                            <p className="mt-4 break-words text-sm leading-6 text-slate-300">
                              {item.description}
                            </p>

                            {Array.isArray(item.highlights) &&
                              item.highlights.length > 0 && (

                                <ul className="mt-3 space-y-1.5 text-xs text-slate-400">

                                  {item.highlights.map((h, i) => (

                                    <li
                                      key={i}
                                      className="flex items-start gap-2"
                                    >

                                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />

                                      <span className="break-words">
                                        {h}
                                      </span>

                                    </li>

                                  ))}

                                </ul>

                              )}

                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">

                            <Link
                              href={`/resell/${item.id}`}
                              className="font-semibold text-blue-300 hover:underline"
                            >
                              Open full project page →
                            </Link>

                            {item.brochureUrl ? (

                              <a
                                href={item.brochureUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-300 underline hover:text-white"
                              >
                                View Brochure
                              </a>

                            ) : (

                              <span className="text-slate-500">
                                Brochure included in portal
                              </span>

                            )}

                          </div>

                        </div>

                      );

                    })}

                    {!otherProjects.length && (

                      <p className="text-sm text-slate-400 md:col-span-2 xl:col-span-3">
                        No additional projects found.
                      </p>

                    )}

                  </div>

                )}

            </div>

          )}

        </div>

      </div>

    </main>
  );
}
