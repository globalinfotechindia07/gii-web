"use client";

import { useEffect, useState } from "react";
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

export default function ResellerProjects({ module }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [marketPage, setMarketPage] = useState(1);
  const [marketSearch, setMarketSearch] = useState("");
  const [marketSelected, setMarketSelected] = useState(null);
  const queryClient = useQueryClient();

  const marketplace = useQuery({
    queryKey: ["projectMarketplace", marketPage, marketSearch],
    queryFn: () =>
      apiGet("/reseller/marketplace", {
        page: marketPage,
        limit: 12,
        q: marketSearch || undefined,
      }),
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

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            value={marketSearch}
            onChange={(event) => {
              setMarketSearch(event.target.value);
              setMarketPage(1);
              setMarketSelected(null);
            }}
            placeholder="Search projects, products, or categories"
            className={`${inputClass} w-full sm:max-w-xl`}
          />
        </div>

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
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((project) => {
                  const isSelected = activeProject?.id === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setMarketSelected(project.id)}
                      className={`w-full overflow-hidden rounded-xl border text-left transition ${
                        isSelected
                          ? "border-blue-400 bg-blue-950/30"
                          : "border-white/10 bg-slate-900 hover:border-white/20"
                      }`}
                    >
                      {project.hasImage && (
                        <MarketplaceImage
                          productId={project.product?.id}
                          alt={project.product?.name || project.name}
                          className="h-36 w-full object-cover"
                        />
                      )}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs uppercase tracking-wide text-blue-300">
                              {project.product?.category?.name || "Project"}
                            </p>
                            <h2 className="mt-1 break-words text-base font-semibold text-white sm:text-lg">
                              {project.name}
                            </h2>
                          </div>
                          <Badge tone={statusTone(project.requestStatus)}>
                            {project.requestStatus}
                          </Badge>
                        </div>
                        <p className="mt-2 line-clamp-3 text-sm text-slate-400">
                          {project.description ||
                            project.product?.description ||
                            "Details available on selection."}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <Pager
                page={marketPage}
                totalPages={marketplace.data?.meta?.totalPages || 1}
                onChange={setMarketPage}
              />
            </div>

            <Panel className="min-w-0 lg:col-span-5 lg:sticky lg:top-6 xl:col-span-4">
              {!activeProject ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Select a project to view details.
                </p>
              ) : (
                <>
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
                    {activeProject.product?.category?.name || "Project"}
                  </p>
                  <h2 className="mt-2 break-words text-xl font-bold text-white sm:text-2xl">
                    {activeProject.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">{activeProject.product?.name}</p>
                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                    {activeProject.description ||
                      activeProject.product?.description ||
                      "No description provided."}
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
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      className={`${buttonClass} w-full sm:w-auto`}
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
                    <p className="mt-2 text-xs text-slate-500">
                      Requests need Super Admin approval. The current backend project data does not include pricing or feature fields.
                    </p>
                  </div>
                </>
              )}
            </Panel>
          </div>
        )}
      </>
    );
  }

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
                  <p className="mt-1 text-xs text-slate-500">
                    {doc.project.name} · {doc.kind} · {doc.version || "No version"}
                  </p>
                </div>
                <button
                  type="button"
                  className={`${secondaryButtonClass} w-full shrink-0 sm:w-auto`}
                  onClick={() =>
                    downloadFile(
                      `/reseller/projects/${doc.project.id}/documents/${doc.id}/download`,
                      doc.title
                    )
                  }
                >
                  Download
                </button>
              </div>
            ))}
            {!resources.length && (
              <p className="py-8 text-sm text-slate-500">
                No project resources have been assigned yet.
              </p>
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
        className={`${inputClass} mb-4 w-full sm:max-w-sm`}
      />

      {projectsQuery.isPending ? (
        <Loading />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6 xl:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {items.map((project) => {
                const isSelected = selectedProjectId === project.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setSelected(project.id);
                      setCredentials(null);
                    }}
                    className={`w-full rounded-xl border p-4 text-left transition sm:p-5 ${
                      isSelected
                        ? "border-blue-400 bg-blue-950/30"
                        : "border-white/10 bg-slate-900 hover:border-white/20"
                    }`}
                  >
                    <p className="truncate text-xs uppercase tracking-wide text-blue-300">
                      {project.product?.name}
                    </p>
                    <h2 className="mt-2 break-words text-base font-semibold text-white sm:text-lg">
                      {project.name}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-400">
                      {project.description || "No project description provided."}
                    </p>
                    <p className="mt-4 text-xs text-slate-500">
                      Assigned {project.assignedAt ? new Date(project.assignedAt).toLocaleDateString() : "—"}
                    </p>
                  </button>
                );
              })}

              {!items.length && (
                <Panel className="sm:col-span-2">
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

          <Panel className="min-w-0 lg:col-span-6 lg:sticky lg:top-6 xl:col-span-5">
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
      )}
    </>
  );
}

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
    <Image
      src={src}
      alt={alt}
      width={640}
      height={360}
      unoptimized
      className={className}
    />
  ) : (
    <div className={`${className} flex items-center justify-center bg-slate-950 text-xs text-slate-600`}>
      Project preview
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

  const inlineCredentials = normalizeCredentialsList(
    item?.credentials ?? item?.testingCredentials
  );

  const fetchedCredentials =
    credentials !== null ? normalizeCredentialsList(credentials) : null;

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
      
    }
  };

  const files = [...(item?.documents || []), ...(item?.screenshots || [])];
  const shouldShowSection =
    Boolean(item?.hasCredentials) ||
    inlineCredentials.length > 0 ||
    Array.isArray(item?.credentials);

  return (
    <div className="min-w-0">
      <p className="truncate text-xs font-bold uppercase tracking-widest text-blue-300">
        {item?.product?.name}
      </p>
      <h2 className="mt-2 break-words text-xl font-bold text-white sm:text-2xl">
        {item?.name}
      </h2>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
        {item?.description || "No description provided."}
      </p>

      {item?.demoUrl && (
        <a
          href={item.demoUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block break-all text-sm text-blue-300 underline"
        >
          Open demo
        </a>
      )}

      <div className="mt-6">
        <h3 className="font-semibold text-white">Project resources</h3>
        {files.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col gap-2 border-t border-white/5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3"
          >
            <span className="min-w-0 break-words">
              {doc.title}
              {doc.kind && (
                <span className="ml-2 text-xs text-slate-500">{doc.kind}</span>
              )}
            </span>
            <button
              type="button"
              className={`${secondaryButtonClass} w-full shrink-0 sm:w-auto`}
              onClick={() =>
                downloadFile(
                  `/reseller/projects/${item.id}/documents/${doc.id}/download`,
                  doc.title
                )
              }
            >
              Download
            </button>
          </div>
        ))}
        {!files.length && (
          <p className="mt-2 text-sm text-slate-500">No files assigned.</p>
        )}
      </div>

      {shouldShowSection && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-semibold text-white">Testing access</h3>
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
          </div>

          {error && (
            <div className="mt-3">
              <ErrorText error={error} />
            </div>
          )}

          {visibleCredentials !== null && (
            <div className="mt-3 space-y-3">
              {!visibleCredentials.length ? (
                <div className="rounded-lg bg-slate-950 p-3 text-sm text-slate-400">
                  No credentials found for this project.
                </div>
              ) : (
                visibleCredentials.map((cred, index) => (
                  <div
                    key={cred.id}
                    className="rounded-lg border border-white/10 bg-slate-950 p-3.5 text-sm"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <span className="font-medium text-blue-300">
                        {cred.label}
                      </span>
                      <span className="text-xs text-slate-500">
                        #{index + 1}
                      </span>
                    </div>

                    <p className="break-all text-slate-300">
                      <span className="text-slate-400">Testing URL: </span>
                      {cred.testingUrl ? (
                        <a
                          className="text-blue-300 underline"
                          href={cred.testingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {cred.testingUrl}
                        </a>
                      ) : (
                        "—"
                      )}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="break-all text-slate-300">
                        <span className="text-slate-400">Username: </span>
                        <code className="rounded bg-slate-900 px-1.5 py-0.5 text-white">
                          {cred.username || "—"}
                        </code>
                      </p>
                      {cred.username && (
                        <button
                          type="button"
                          onClick={() => copyValue(cred.username, `${cred.id}-user`)}
                          className="text-xs text-blue-300 hover:underline"
                        >
                          {copiedKey === `${cred.id}-user` ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="break-all text-slate-300">
                        <span className="text-slate-400">Password: </span>
                        <code className="rounded bg-slate-900 px-1.5 py-0.5 text-white">
                          {cred.password || "—"}
                        </code>
                      </p>
                      {cred.password && (
                        <button
                          type="button"
                          onClick={() => copyValue(cred.password, `${cred.id}-pass`)}
                          className="text-xs text-blue-300 hover:underline"
                        >
                          {copiedKey === `${cred.id}-pass` ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>

                    {cred.notes && (
                      <p className="mt-2 break-words text-xs text-slate-400">
                        {cred.notes}
                      </p>
                    )}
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