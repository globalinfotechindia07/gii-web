"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { apiClient, apiGet, apiPost, downloadFile } from "../../../services";
import {
  Badge,
  ErrorText,
  Loading,
  Notice,
  PageHeading,
  Pager,
  Panel,
  inputClass,
  secondaryButtonClass,
  buttonClass,
} from "./ui";

/* ---------- helpers ---------- */

function normalizeCredentialsList(payload) {
  if (!payload) return [];
  const source = payload.credentials ?? payload.items ?? payload.data ?? payload;
  const list = Array.isArray(source) ? source : [source];

  return list
    .filter((entry) => entry && typeof entry === "object")
    .map((entry, idx) => ({
      id: entry.id ?? entry._id ?? `cred-${idx}`,
      label: entry.label || entry.title || entry.role || entry.name || `Account ${idx + 1}`,
      testingUrl: entry.testingUrl || entry.url || entry.loginUrl || entry.demoUrl || "",
      username: entry.username ?? entry.userName ?? entry.email ?? entry.login ?? "",
      password: entry.password ?? entry.pass ?? entry.secret ?? "",
      notes: entry.notes || entry.description || "",
    }))
    .filter((entry) => entry.testingUrl || entry.username || entry.password || entry.notes);
}

// Layout (desktop, tablet, mobile - sab par same):
// Row 1 = project card(s), har row me ek card (full width). Row 2 = detail card (full width).
// Agar list me ek row me 2 card chahiye ho to LIST_GRID me "md:grid-cols-2" jod do.
const SPLIT_GRID = "flex flex-col gap-5 xl:gap-6";
const LIST_GRID = "grid grid-cols-1 gap-3";

function useScrollToDetail() {
  const ref = useRef(null);
  const scroll = () => {
    if (typeof window === "undefined") return;
    setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  return [ref, scroll];
}

function Avatar({ name }) {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-base font-bold text-white shadow-lg shadow-blue-900/30">
      {(name || "P").trim().charAt(0).toUpperCase()}
    </div>
  );
}

function SectionTitle({ children, action }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">{children}</h3>
      {action}
    </div>
  );
}

function ListCard({ selected, onClick, eyebrow, title, description, footer, badge, image }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border text-left transition duration-200 ${
        selected
          ? "border-blue-400 bg-blue-950/40 shadow-lg shadow-blue-900/20 ring-1 ring-blue-400/40"
          : "border-white/10 bg-slate-900/80 hover:-translate-y-0.5 hover:border-white/25"
      }`}
    >
      {image}
      <div className="flex flex-1 gap-3 p-5">
        <Avatar name={title} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-blue-300">{eyebrow}</p>
            {badge}
          </div>
          <h2 className="mt-1 break-words text-base font-semibold text-white">{title}</h2>
          <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{description}</p>
          {footer && <p className="mt-3 text-xs text-slate-500">{footer}</p>}
        </div>
      </div>
    </button>
  );
}

/* ---------- main ---------- */

export default function ResellerProjects({ module }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [marketPage, setMarketPage] = useState(1);
  const [marketSearch, setMarketSearch] = useState("");
  const [marketSelected, setMarketSelected] = useState(null);
  const [detailRef, scrollToDetail] = useScrollToDetail();
  const queryClient = useQueryClient();

  const marketplace = useQuery({
    queryKey: ["projectMarketplace", marketPage, marketSearch],
    queryFn: () =>
      apiGet("/reseller/marketplace", { page: marketPage, limit: 12, q: marketSearch || undefined }),
    enabled: module === "browse",
    refetchInterval: module === "browse" ? 15000 : false,
  });

  const requestProject = useMutation({
    mutationFn: (projectId) => apiPost("/reseller/projects/request", { projectId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projectMarketplace"] });
      queryClient.invalidateQueries({ queryKey: ["projectAssignments"] });
    },
  });

  const projectsQuery = useQuery({
    queryKey: ["myProjects", module, page, q],
    queryFn: () =>
      apiGet("/reseller/projects", {
        page,
        limit: module === "documents" ? 100 : 20,
        q: q || undefined,
      }),
    enabled: module !== "browse",
    refetchInterval: module === "projects" ? 15000 : false,
  });

  const assignedProjects = projectsQuery.data?.items || [];
  const selectedProjectId =
    module === "projects"
      ? assignedProjects.some((project) => project.id === selected)
        ? selected
        : assignedProjects[0]?.id ?? null
      : selected;

  const detail = useQuery({
    queryKey: ["myProjectDetail", selectedProjectId],
    queryFn: () => apiGet(`/reseller/projects/${selectedProjectId}`),
    enabled: module === "projects" && !!selectedProjectId,
  });

  /* ----- Browse Projects ----- */
  if (module === "browse") {
    const items = marketplace.data?.items || [];
    const activeProject = items.find((project) => project.id === marketSelected) || items[0];
    const statusTone = (status) =>
      status === "ASSIGNED" ? "green" : status === "PENDING" ? "amber" : "default";

    return (
      <>
        <PageHeading
          eyebrow="Projects marketplace"
          title="Browse Projects"
          description="Explore active projects and request access. Super Admin approval is required before a project appears in My Projects."
        />
        {requestProject.isError && (
          <div className="mb-4">
            <ErrorText error={requestProject.error} />
          </div>
        )}
        {requestProject.isSuccess && (
          <div className="mb-4">
            <Notice tone="success">
              Project request sent. It will appear in My Projects after Super Admin approval.
            </Notice>
          </div>
        )}

        <input
          value={marketSearch}
          onChange={(event) => {
            setMarketSearch(event.target.value);
            setMarketPage(1);
            setMarketSelected(null);
          }}
          placeholder="Search projects, products, or categories"
          className={`${inputClass} mb-5 w-full md:max-w-md`}
        />

        {marketplace.isPending ? (
          <Loading label="Loading active projects..." />
        ) : marketplace.isError ? (
          <ErrorText error={marketplace.error} />
        ) : !items.length ? (
          <Panel>
            <p className="py-8 text-center text-sm text-slate-400">
              There are no active projects available right now. Check back later or contact your Super Admin.
            </p>
          </Panel>
        ) : (
          <div className={SPLIT_GRID}>
            <div className="flex min-w-0 flex-col">
              <div className={LIST_GRID}>
                {items.map((project) => (
                  <ListCard
                    key={project.id}
                    selected={activeProject?.id === project.id}
                    onClick={() => {
                      setMarketSelected(project.id);
                      scrollToDetail();
                    }}
                    eyebrow={project.product?.category?.name || "Project"}
                    title={project.name}
                    description={
                      project.description || project.product?.description || "Details available on selection."
                    }
                    badge={<Badge tone={statusTone(project.requestStatus)}>{project.requestStatus}</Badge>}
                    image={
                      project.hasImage && project.product?.id ? (
                        <MarketplaceImage
                          productId={project.product.id}
                          alt={project.product?.name || project.name}
                          className="h-32 w-full object-cover"
                        />
                      ) : null
                    }
                  />
                ))}
              </div>
              <Pager
                page={marketPage}
                totalPages={marketplace.data?.meta?.totalPages || 1}
                onChange={setMarketPage}
              />
            </div>

            <div ref={detailRef} className="flex min-w-0 scroll-mt-4 flex-col">
              <Panel className="flex-1 overflow-hidden">
                {!activeProject ? (
                  <p className="py-10 text-center text-sm text-slate-500">Select a project to view details.</p>
                ) : (
                  <div>
                    {activeProject.hasImage && activeProject.product?.id && (
                      <MarketplaceImage
                        productId={activeProject.product.id}
                        alt={activeProject.product?.name || activeProject.name}
                        className="mb-5 h-44 w-full rounded-xl object-cover sm:h-56"
                      />
                    )}
                    <div className="flex items-start gap-4">
                      <Avatar name={activeProject.name} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
                          {activeProject.product?.category?.name || "Project"}
                        </p>
                        <h2 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">
                          {activeProject.name}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-400">{activeProject.product?.name}</p>
                      </div>
                      <Badge tone={statusTone(activeProject.requestStatus)}>{activeProject.requestStatus}</Badge>
                    </div>

                    <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                      {activeProject.description || activeProject.product?.description || "No description provided."}
                    </p>

                    {activeProject.demoUrl && (
                      <a
                        href={activeProject.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-block break-all text-sm text-blue-300 underline"
                      >
                        Open project demo
                      </a>
                    )}

                    <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500 sm:max-w-sm">
                        Requests need Super Admin approval. The current backend project data does not include pricing or feature fields.
                      </p>
                      <button
                        type="button"
                        className={`${buttonClass} w-full shrink-0 sm:w-auto`}
                        disabled={activeProject.requestStatus !== "AVAILABLE" || requestProject.isPending}
                        onClick={() => requestProject.mutate(activeProject.id)}
                      >
                        {requestProject.isPending
                          ? "Sending request..."
                          : activeProject.requestStatus === "PENDING"
                            ? "Request pending approval"
                            : activeProject.requestStatus === "ASSIGNED"
                              ? "Already assigned"
                              : "Request project access"}
                      </button>
                    </div>
                  </div>
                )}
              </Panel>
            </div>
          </div>
        )}
      </>
    );
  }

  /* ----- Documents ----- */
  if (module === "documents") {
    if (projectsQuery.isPending) return <Loading />;
    if (projectsQuery.isError) return <ErrorText error={projectsQuery.error} />;

    const resources = (projectsQuery.data?.items || []).flatMap((project) => [
      ...(project.documents || []).map((doc) => ({ ...doc, project, kind: "DOCUMENT" })),
      ...(project.screenshots || []).map((doc) => ({ ...doc, project, kind: "SCREENSHOT" })),
    ]);

    return (
      <>
        <PageHeading
          eyebrow="Private files"
          title="Documents"
          description="Only files for projects assigned to your authenticated reseller account are listed."
        />
        <Panel>
          <div className="divide-y divide-white/5">
            {resources.map((doc) => (
              <div
                key={`${doc.project.id}-${doc.id}`}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="break-words font-semibold text-white">{doc.title}</p>
                  <p className="mt-1 break-words text-xs text-slate-500">
                    {doc.project.name} · {doc.kind} · {doc.version || "No version"}
                  </p>
                </div>
                <button
                  type="button"
                  className={`${secondaryButtonClass} w-full shrink-0 sm:w-auto`}
                  onClick={() =>
                    downloadFile(`/reseller/projects/${doc.project.id}/documents/${doc.id}/download`, doc.title)
                  }
                >
                  Download
                </button>
              </div>
            ))}
            {!resources.length && (
              <p className="py-8 text-sm text-slate-500">No project resources have been assigned yet.</p>
            )}
          </div>
          {(projectsQuery.data?.meta?.total || 0) > 100 && (
            <p className="mt-3 text-xs text-amber-300">
              Showing the first 100 projects; backend pagination is available for individual projects.
            </p>
          )}
        </Panel>
      </>
    );
  }

  /* ----- My Projects ----- */
  const items = assignedProjects;

  return (
    <>
      <PageHeading
        eyebrow="Assigned catalog"
        title="My Projects"
        description="Project information, demo links and files assigned to your account."
      />
      <ErrorText error={projectsQuery.error} />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
        placeholder="Search assigned projects"
        className={`${inputClass} mb-5 w-full md:max-w-md`}
      />

      {projectsQuery.isPending ? (
        <Loading />
      ) : (
        <div className={SPLIT_GRID}>
          <div className="flex min-w-0 flex-col">
            <div className={LIST_GRID}>
              {items.map((project) => (
                <ListCard
                  key={project.id}
                  selected={selectedProjectId === project.id}
                  onClick={() => {
                    setSelected(project.id);
                    setCredentials(null);
                    scrollToDetail();
                  }}
                  eyebrow={project.product?.name || "Project"}
                  title={project.name}
                  description={project.description || "No project description provided."}
                  footer={`Assigned ${
                    project.assignedAt ? new Date(project.assignedAt).toLocaleDateString() : "—"
                  }`}
                />
              ))}
              {!items.length && (
                <Panel className="sm:col-span-2 lg:col-span-1">
                  <p className="text-sm text-slate-400">
                    No projects are assigned yet. Your assigned projects will appear here.
                  </p>
                </Panel>
              )}
            </div>
            <Pager
              page={page}
              totalPages={projectsQuery.data?.meta?.totalPages || 1}
              onChange={setPage}
            />
          </div>

          <div ref={detailRef} className="flex min-w-0 scroll-mt-4 flex-col">
            <Panel className="flex-1">
              {!selectedProjectId ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  Select one of your assigned projects to view details.
                </p>
              ) : detail.isPending ? (
                <Loading />
              ) : detail.isError ? (
                <ErrorText error={detail.error} />
              ) : (
                <ProjectDetails
                  item={detail.data?.item || detail.data}
                  credentials={credentials}
                  setCredentials={setCredentials}
                />
              )}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- sub components ---------- */

function MarketplaceImage({ productId, alt, className }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (!productId) return;
    let currentUrl;
    let active = true;
    apiClient
      .get(`/reseller/marketplace/products/${productId}/image`, { responseType: "blob" })
      .then(({ data }) => {
        currentUrl = URL.createObjectURL(data);
        if (active) setSrc(currentUrl);
        else URL.revokeObjectURL(currentUrl);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [productId]);

  return src ? (
    <Image src={src} alt={alt} width={640} height={360} unoptimized className={className} />
  ) : (
    <div className={`${className} flex items-center justify-center bg-slate-950 text-xs text-slate-600`}>
      Project preview
    </div>
  );
}

function CredentialField({ label, value, onCopy, copied }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-900/70 px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-0.5 break-all font-mono text-sm text-white">{value || "—"}</p>
      </div>
      {value && (
        <button
          type="button"
          onClick={onCopy}
          className="shrink-0 rounded-md border border-white/10 px-2.5 py-1 text-xs text-blue-300 transition hover:border-blue-400/50"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      )}
    </div>
  );
}

function ProjectDetails({ item, credentials, setCredentials }) {
  const [error, setError] = useState(null);
  const [loadingCreds, setLoadingCreds] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  useEffect(() => {
    setError(null);
    setCopiedKey(null);
  }, [item?.id]);

  const inlineCredentials = normalizeCredentialsList(item?.credentials ?? item?.testingCredentials);
  const fetchedCredentials = credentials !== null ? normalizeCredentialsList(credentials) : null;
  const visibleCredentials =
    fetchedCredentials !== null
      ? fetchedCredentials
      : inlineCredentials.length > 0 && item?.hasCredentials === false
        ? inlineCredentials
        : fetchedCredentials;

  const showCredentials = async () => {
    if (credentials !== null) {
      setCredentials(null);
      return;
    }
    try {
      setLoadingCreds(true);
      setError(null);
      const res = await apiGet(`/reseller/projects/${item.id}/credentials`);
      setCredentials(res);
    } catch (err) {
      setError(err);
    } finally {
      setLoadingCreds(false);
    }
  };

  const copyValue = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const files = [...(item?.documents || []), ...(item?.screenshots || [])];
  const shouldShowSection =
    Boolean(item?.hasCredentials) || inlineCredentials.length > 0 || Array.isArray(item?.credentials);

  return (
    <div className="min-w-0">
      {/* header */}
      <div className="flex items-start gap-4">
        <Avatar name={item?.name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold uppercase tracking-widest text-blue-300">
            {item?.product?.name}
          </p>
          <h2 className="mt-1 break-words text-xl font-bold text-white sm:text-2xl">{item?.name}</h2>
        </div>
        {item?.demoUrl && (
          <a
            href={item.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden shrink-0 rounded-lg border border-blue-400/40 px-3 py-1.5 text-sm text-blue-300 transition hover:bg-blue-500/10 sm:inline-block"
          >
            Open demo
          </a>
        )}
      </div>

      <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
        {item?.description || "No description provided."}
      </p>

      {item?.highlightsHtml && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h3]:mb-1.5 [&_h3]:text-sm [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:text-blue-600 [&_a]:underline">
          <div dangerouslySetInnerHTML={{ __html: item.highlightsHtml }} />
        </div>
      )}

      {item?.notes && (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-sm text-slate-800">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Project Notes</p>
          <p className="mt-1 whitespace-pre-wrap">{item.notes}</p>
        </div>
      )}

      {Array.isArray(item?.urls) && item.urls.length > 0 && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <SectionTitle>Project URLs</SectionTitle>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {item.urls.map((u, idx) => (
              <a
                key={`${u.url}-${idx}`}
                href={u.url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-xl border border-slate-200 bg-white p-3 text-sm transition hover:border-blue-400"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{u.label}</span>
                  {u.type && (
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-blue-700">
                      {u.type}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-blue-600 underline">{u.url}</p>
                {u.note && <p className="mt-1 text-xs text-slate-500">{u.note}</p>}
              </a>
            ))}
          </div>
        </div>
      )}

      {item?.demoUrl && (
        <a
          href={item.demoUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block break-all text-sm text-blue-300 underline sm:hidden"
        >
          Open demo
        </a>
      )}

      {/* resources */}
      <div className="mt-7 border-t border-white/10 pt-5">
        <SectionTitle>Project resources</SectionTitle>
        <div className="mt-3 space-y-2">
          {files.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-2 rounded-xl border border-white/5 bg-slate-950/60 p-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <span className="min-w-0 break-words text-slate-200">
                {doc.title}
                {doc.kind && <span className="ml-2 text-xs text-slate-500">{doc.kind}</span>}
              </span>
              <button
                type="button"
                className={`${secondaryButtonClass} w-full shrink-0 sm:w-auto`}
                onClick={() =>
                  downloadFile(`/reseller/projects/${item.id}/documents/${doc.id}/download`, doc.title)
                }
              >
                Download
              </button>
            </div>
          ))}
          {!files.length && <p className="text-sm text-slate-500">No files assigned.</p>}
        </div>
      </div>

      {/* credentials */}
      {shouldShowSection && (
        <div className="mt-7 border-t border-white/10 pt-5">
          <SectionTitle
            action={
              <button
                type="button"
                onClick={showCredentials}
                disabled={loadingCreds}
                className={`${secondaryButtonClass} w-full sm:w-auto`}
              >
                {loadingCreds
                  ? "Loading..."
                  : visibleCredentials !== null
                    ? "Hide credentials"
                    : "Reveal credentials"}
              </button>
            }
          >
            Testing access
          </SectionTitle>

          {error && (
            <div className="mt-3">
              <ErrorText error={error} />
            </div>
          )}

          {visibleCredentials !== null && (
            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {!visibleCredentials.length ? (
                <div className="rounded-xl bg-slate-950 p-3 text-sm text-slate-400 lg:col-span-2">
                  No credentials found for this project.
                </div>
              ) : (
                visibleCredentials.map((cred, index) => (
                  <div
                    key={cred.id}
                    className="min-w-0 space-y-2 rounded-xl border border-white/10 bg-slate-950 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1">
                      <span className="min-w-0 truncate text-sm font-semibold text-blue-300">{cred.label}</span>
                      <span className="shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                        #{index + 1}
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-900/70 px-3 py-2">
                      <p className="text-[11px] uppercase tracking-wider text-slate-500">Login URL</p>
                      {(cred.url || cred.testingUrl) ? (
                        <a
                          className="mt-0.5 block break-all text-sm text-blue-600 underline"
                          href={cred.url || cred.testingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {cred.url || cred.testingUrl}
                        </a>
                      ) : (
                        <p className="mt-0.5 text-sm text-slate-700">—</p>
                      )}
                    </div>

                    {cred.note && (
                      <div className="rounded-lg bg-slate-900/70 px-3 py-2">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500">Note</p>
                        <p className="mt-0.5 text-xs text-slate-700">{cred.note}</p>
                      </div>
                    )}

                    <CredentialField
                      label="Username"
                      value={cred.username}
                      copied={copiedKey === `${cred.id}-user`}
                      onCopy={() => copyValue(cred.username, `${cred.id}-user`)}
                    />
                    <CredentialField
                      label="Password"
                      value={cred.password}
                      copied={copiedKey === `${cred.id}-pass`}
                      onCopy={() => copyValue(cred.password, `${cred.id}-pass`)}
                    />

                    {cred.notes && <p className="break-words text-xs text-slate-400">{cred.notes}</p>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}