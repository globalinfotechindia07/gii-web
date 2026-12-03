"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { apiClient, apiGet, apiPost, downloadFile } from "../../../services";
import { Badge, ErrorText, Loading, Notice, PageHeading, Pager, Panel, inputClass, secondaryButtonClass, buttonClass } from "./ui";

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
    queryFn: () => apiGet("/reseller/marketplace", { page: marketPage, limit: 12, q: marketSearch || undefined }),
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
    queryFn: () => apiGet("/reseller/projects", { page, limit: module === "documents" ? 100 : 20, q: q || undefined }),
    enabled: module !== "browse",
    refetchInterval: module === "projects" ? 15000 : false,
  });
  const assignedProjects = projectsQuery.data?.items || [];
  const selectedProjectId = module === "projects"
    ? assignedProjects.some((project) => project.id === selected) ? selected : assignedProjects[0]?.id ?? null
    : selected;
  const detail = useQuery({ queryKey: ["myProjectDetail", selectedProjectId], queryFn: () => apiGet(`/reseller/projects/${selectedProjectId}`), enabled: module === "projects" && !!selectedProjectId });

  if (module === "browse") {
    const items = marketplace.data?.items || [];
    const activeProject = items.find((project) => project.id === marketSelected) || items[0];
    const statusTone = (status) => status === "ASSIGNED" ? "green" : status === "PENDING" ? "amber" : "default";
    return <>
      <PageHeading eyebrow="Projects marketplace" title="Browse Projects" description="Explore active projects and request access. Super Admin approval is required before a project appears in My Projects." />
      {requestProject.isError && <div className="mb-4"><ErrorText error={requestProject.error} /></div>}
      {requestProject.isSuccess && <div className="mb-4"><Notice tone="success">Project request sent. It will appear in My Projects after Super Admin approval.</Notice></div>}
      <div className="mb-4 flex flex-wrap gap-3"><input value={marketSearch} onChange={(event) => { setMarketSearch(event.target.value); setMarketPage(1); setMarketSelected(null); }} placeholder="Search projects, products, or categories" className={`${inputClass} max-w-xl`} /></div>
      {marketplace.isPending ? <Loading label="Loading active projects..." /> : marketplace.isError ? <ErrorText error={marketplace.error} /> : !items.length ? <Panel><p className="py-8 text-center text-sm text-slate-400">There are no active projects available right now. Check back later or contact your Super Admin.</p></Panel> : <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <div><div className="grid gap-3 sm:grid-cols-2">{items.map((project) => <button key={project.id} onClick={() => setMarketSelected(project.id)} className={`overflow-hidden rounded-xl border text-left transition ${activeProject?.id === project.id ? "border-blue-400 bg-blue-950/30" : "border-white/10 bg-slate-900 hover:border-white/20"}`}>
          {project.hasImage && <MarketplaceImage productId={project.product.id} alt={project.product.name} className="h-36 w-full object-cover" />}
          <div className="p-4"><div className="flex items-start justify-between gap-2"><div><p className="text-xs uppercase tracking-wide text-blue-300">{project.product?.category?.name || "Project"}</p><h2 className="mt-1 text-lg font-semibold text-white">{project.name}</h2></div><Badge tone={statusTone(project.requestStatus)}>{project.requestStatus}</Badge></div><p className="mt-2 line-clamp-3 text-sm text-slate-400">{project.description || project.product?.description || "Details available on selection."}</p></div>
        </button>)}</div><Pager page={marketPage} totalPages={marketplace.data?.meta?.totalPages || 1} onChange={setMarketPage} /></div>
        <Panel className="xl:sticky xl:top-8">{!activeProject ? <p className="py-8 text-center text-sm text-slate-500">Select a project to view details.</p> : <>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-300">{activeProject.product?.category?.name || "Project"}</p>
          <h2 className="mt-2 text-2xl font-bold text-white">{activeProject.name}</h2>
          <p className="mt-1 text-sm text-slate-400">{activeProject.product?.name}</p>
          <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-300">{activeProject.description || activeProject.product?.description || "No description provided."}</p>
          {activeProject.demoUrl && <a href={activeProject.demoUrl} target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm text-blue-300 underline">Open project demo</a>}
          <div className="mt-6 border-t border-white/10 pt-5"><button className={buttonClass} disabled={activeProject.requestStatus !== "AVAILABLE" || requestProject.isPending} onClick={() => requestProject.mutate(activeProject.id)}>{requestProject.isPending ? "Sending request..." : activeProject.requestStatus === "PENDING" ? "Request pending approval" : activeProject.requestStatus === "ASSIGNED" ? "Already assigned" : "Request project access"}</button><p className="mt-2 text-xs text-slate-500">Requests need Super Admin approval. The current backend project data does not include pricing or feature fields.</p></div>
        </>}</Panel>
      </div>}
    </>;
  }

  if (module === "documents") {
    if (projectsQuery.isPending) return <Loading />;
    if (projectsQuery.isError) return <ErrorText error={projectsQuery.error} />;
    const resources = (projectsQuery.data?.items || []).flatMap((project) => [
      ...(project.documents || []).map((doc) => ({ ...doc, project, kind: "DOCUMENT" })),
      ...(project.screenshots || []).map((doc) => ({ ...doc, project, kind: "SCREENSHOT" })),
    ]);
    return <><PageHeading eyebrow="Private files" title="Documents" description="Only files for projects assigned to your authenticated reseller account are listed." /><Panel><div className="divide-y divide-white/5">{resources.map((doc) => <div key={`${doc.project.id}-${doc.id}`} className="flex flex-wrap items-center justify-between gap-4 py-4"><div><p className="font-semibold text-white">{doc.title}</p><p className="mt-1 text-xs text-slate-500">{doc.project.name} · {doc.kind} · {doc.version || "No version"}</p></div><button className={secondaryButtonClass} onClick={() => downloadFile(`/reseller/projects/${doc.project.id}/documents/${doc.id}/download`, doc.title)}>Download</button></div>)}{!resources.length && <p className="py-8 text-sm text-slate-500">No project resources have been assigned yet.</p>}</div>{(projectsQuery.data?.meta?.total || 0) > 100 && <p className="mt-3 text-xs text-amber-300">Showing the first 100 projects; backend pagination is available for individual projects.</p>}</Panel></>;
  }

  const items = assignedProjects;
  return <><PageHeading eyebrow="Assigned catalog" title="My Projects" description="Project information, demo links and files assigned to your account." />
    <ErrorText error={projectsQuery.error} />
    <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search assigned projects" className={`${inputClass} mb-4 max-w-sm`} />
    {projectsQuery.isPending ? <Loading /> : <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]">
      <div><div className="grid gap-3 sm:grid-cols-2">{items.map((project) => <button key={project.id} onClick={() => { setSelected(project.id); setCredentials(null); }} className={`rounded-xl border p-5 text-left transition ${selectedProjectId === project.id ? "border-blue-400 bg-blue-950/30" : "border-white/10 bg-slate-900 hover:border-white/20"}`}><p className="text-xs uppercase tracking-wide text-blue-300">{project.product?.name}</p><h2 className="mt-2 text-lg font-semibold text-white">{project.name}</h2><p className="mt-2 line-clamp-3 text-sm text-slate-400">{project.description || "No project description provided."}</p><p className="mt-4 text-xs text-slate-500">Assigned {new Date(project.assignedAt).toLocaleDateString()}</p></button>)}{!items.length && <Panel className="sm:col-span-2"><p className="text-sm text-slate-400">No projects are assigned yet. Your assigned projects will appear here.</p></Panel>}</div><Pager page={page} totalPages={projectsQuery.data?.meta?.totalPages || 1} onChange={setPage} /></div>
      <Panel>{!selectedProjectId ? <p className="py-10 text-center text-sm text-slate-500">Select one of your assigned projects to view details.</p> : detail.isPending ? <Loading /> : detail.isError ? <ErrorText error={detail.error} /> : <ProjectDetails item={detail.data.item} credentials={credentials} setCredentials={setCredentials} />}</Panel>
    </div>}
  </>;
}

function MarketplaceImage({ productId, alt, className }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let currentUrl;
    let active = true;
    apiClient.get(`/reseller/marketplace/products/${productId}/image`, { responseType: "blob" })
      .then(({ data }) => {
        currentUrl = URL.createObjectURL(data);
        if (active) setSrc(currentUrl);
        else URL.revokeObjectURL(currentUrl);
      })
      .catch(() => {});
    return () => { active = false; if (currentUrl) URL.revokeObjectURL(currentUrl); };
  }, [productId]);
  return src ? <Image src={src} alt={alt} width={640} height={360} unoptimized className={className} /> : <div className={`${className} flex items-center justify-center bg-slate-950 text-xs text-slate-600`}>Project preview</div>;
}

function ProjectDetails({ item, credentials, setCredentials }) {
  const [error, setError] = useState(null);
  const showCredentials = async () => {
    try { setError(null); setCredentials(await apiGet(`/reseller/projects/${item.id}/credentials`)); }
    catch (err) { setError(err); }
  };
  const files = [...(item.documents || []), ...(item.screenshots || [])];
  return <div><p className="text-xs font-bold uppercase tracking-widest text-blue-300">{item.product?.name}</p><h2 className="mt-2 text-2xl font-bold text-white">{item.name}</h2><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-300">{item.description || "No description provided."}</p>
    {item.demoUrl && <a href={item.demoUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-blue-300 underline">Open demo</a>}
    <div className="mt-6"><h3 className="font-semibold text-white">Project resources</h3>{files.map((doc) => <div key={doc.id} className="flex items-center justify-between gap-3 border-t border-white/5 py-3 text-sm"><span>{doc.title}<span className="ml-2 text-xs text-slate-500">{doc.kind}</span></span><button className={secondaryButtonClass} onClick={() => downloadFile(`/reseller/projects/${item.id}/documents/${doc.id}/download`, doc.title)}>Download</button></div>)}{!files.length && <p className="mt-2 text-sm text-slate-500">No files assigned.</p>}</div>
    {item.hasCredentials && <div className="mt-6 border-t border-white/10 pt-5"><div className="flex items-center justify-between"><h3 className="font-semibold text-white">Testing access</h3><button onClick={showCredentials} className={secondaryButtonClass}>Reveal credentials</button></div>{error && <div className="mt-3"><ErrorText error={error} /></div>}{credentials && <div className="mt-3 rounded-lg bg-slate-950 p-3 text-sm"><p>Testing URL: {credentials.testingUrl ? <a className="text-blue-300 underline" href={credentials.testingUrl} target="_blank" rel="noreferrer">Open URL</a> : "—"}</p><p className="mt-2">Username: <code>{credentials.username}</code></p><p className="mt-1">Password: <code>{credentials.password}</code></p></div>}</div>}
  </div>;
}
