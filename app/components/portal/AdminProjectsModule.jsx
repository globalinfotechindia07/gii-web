"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, apiUpload, downloadFile } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

export default function AdminProjectsModule({ module }) {
  return module === "documents" ? <Documents /> : <Projects />;
}

function Projects() {
  const client = useQueryClient();
  const role = client.getQueryData(["currentUser"])?.role;
  const canManage = role === "SUPER_ADMIN";
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);
  const [revealed, setRevealed] = useState(null);
  const projects = useQuery({ queryKey: ["adminProjects", page, q], queryFn: () => apiGet("/projects", { page, limit: 20, q: q || undefined }) });
  const products = useQuery({ queryKey: ["adminProducts", "project-options"], queryFn: () => apiGet("/products", { page: 1, limit: 100 }) });
  const save = useMutation({
    mutationFn: ({ id, body }) => id ? apiPut(`/projects/${id}`, body) : apiPost("/projects", body),
    onSuccess: () => { setEditing(null); setError(null); client.invalidateQueries({ queryKey: ["adminProjects"] }); }, onError: setError,
  });
  const toggle = useMutation({ mutationFn: ({ id, isActive }) => apiPatch(`/projects/${id}/status`, { isActive }), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }), onError: setError });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/projects/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }), onError: setError });
  const rows = projects.data?.items || [];
  return <><PageHeading eyebrow="Project catalog" title="Projects" description="Create and manage projects, demo links, testing URLs and encrypted credentials. Admins can view records; Super Admin controls changes." />
    {error && <ErrorText error={error} />}
    <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_400px]">
      <Panel><input className={`${inputClass} mb-4 max-w-sm`} placeholder="Search projects" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />{projects.isPending ? <Loading /> : projects.isError ? <ErrorText error={projects.error} /> : <><Table columns={["Project", "Product", "Access", "Resources", "Status", "Actions"]} rows={rows} renderRow={(p) => <tr key={p.id}><Cell><p className="font-medium text-white">{p.name}</p><p className="text-xs text-slate-500">{p.demoUrl || "No demo URL"}</p></Cell><Cell>{p.product?.name}</Cell><Cell>{p._count?.access || 0} reseller(s)</Cell><Cell>{p._count?.documents || 0} files</Cell><Cell><Badge tone={p.isActive ? "green" : "red"}>{p.isActive ? "ACTIVE" : "INACTIVE"}</Badge></Cell><Cell><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} onClick={async () => { try { const detail = await apiGet(`/projects/${p.id}`); setEditing(detail.item); } catch (e) { setError(e); } }}>Edit</button>{canManage && <button className={secondaryButtonClass} onClick={async () => { try { setRevealed(await apiGet(`/projects/${p.id}/credentials/reveal`)); } catch (e) { setError(e); } }}>Reveal credentials</button>}{canManage && <><button className={secondaryButtonClass} onClick={() => toggle.mutate({ id: p.id, isActive: !p.isActive })}>{p.isActive ? "Deactivate" : "Activate"}</button><button className={dangerButtonClass} onClick={() => remove.mutate(p.id)}>Delete</button></>}</div></Cell></tr>} empty="No projects found." /><Pager page={page} totalPages={projects.data?.meta?.totalPages || 1} onChange={setPage} /></>}</Panel>
      <Panel><h2 className="mb-4 font-semibold text-white">{editing ? "Edit project" : "Add project"}</h2><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const body = { name: f.get("name"), productId: f.get("productId"), description: f.get("description"), demoUrl: f.get("demoUrl"), testingUrl: f.get("testingUrl"), isActive: f.get("isActive") === "true", testingUsername: f.get("testingUsername"), testingPassword: f.get("testingPassword") }; save.mutate({ id: editing?.id, body }); }}>
        <Field label="Project name"><input name="name" required minLength={2} defaultValue={editing?.name || ""} className={inputClass} /></Field>
        <Field label="Product"><select name="productId" required defaultValue={editing?.productId || ""} className={inputClass}><option value="" disabled>Select a product</option>{(products.data?.items || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Description"><textarea name="description" rows={3} defaultValue={editing?.description || ""} className={inputClass} /></Field>
        <Field label="Demo URL"><input name="demoUrl" type="url" defaultValue={editing?.demoUrl || ""} className={inputClass} /></Field>
        <Field label="Testing URL"><input name="testingUrl" type="url" defaultValue={editing?.testingUrl || ""} className={inputClass} /></Field>
        <Field label="Testing username (optional)"><input name="testingUsername" autoComplete="off" className={inputClass} /></Field>
        <Field label="Testing password (leave blank to keep existing)"><input name="testingPassword" type="password" autoComplete="new-password" className={inputClass} /></Field>
        {!canManage && <p className="text-xs text-amber-300">Project changes are restricted to Super Admin by the backend.</p>}
        {canManage && <button disabled={save.isPending} className={buttonClass}>{save.isPending ? "Saving..." : editing ? "Save project" : "Create project"}</button>}
        {editing && <button type="button" onClick={() => setEditing(null)} className={`${secondaryButtonClass} ml-2`}>Cancel</button>}
      </form>
      {revealed && <div className="mt-5 rounded-lg border border-amber-500/20 bg-amber-950/20 p-4"><div className="flex items-center justify-between"><h3 className="font-semibold text-amber-100">Revealed credentials</h3><button onClick={() => setRevealed(null)} className="text-xs text-slate-400">Hide</button></div><p className="mt-2 text-sm">Username: <code>{revealed.username}</code></p><p className="mt-1 text-sm">Password: <code>{revealed.password}</code></p></div>}
      </Panel>
    </div>
  </>;
}

function Documents() {
  const client = useQueryClient();
  const canManage = client.getQueryData(["currentUser"])?.role === "SUPER_ADMIN";
  const projects = useQuery({ queryKey: ["documentProjects"], queryFn: () => apiGet("/projects", { page: 1, limit: 100 }) });
  const [projectId, setProjectId] = useState("");
  const [error, setError] = useState(null);
  const detail = useQuery({ queryKey: ["projectDocuments", projectId], queryFn: () => apiGet(`/projects/${projectId}`), enabled: !!projectId });
  const clientInvalidate = () => client.invalidateQueries({ queryKey: ["projectDocuments", projectId] });
  const upload = useMutation({ mutationFn: (form) => apiUpload(`/projects/${projectId}/documents`, form), onSuccess: clientInvalidate, onError: setError });
  const remove = useMutation({ mutationFn: (docId) => apiDelete(`/projects/${projectId}/documents/${docId}`), onSuccess: clientInvalidate, onError: setError });
  const docs = detail.data?.item?.documents || [];
  const screenshots = detail.data?.item?.screenshots || [];
  return <><PageHeading eyebrow="Project resources" title="Documents & Resources" description="Upload project PDFs and screenshots. Download access follows the backend’s project access rules." />
    {error && <ErrorText error={error} />}
    <Panel className="mb-5"><Field label="Choose project"><select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass}><option value="">Select a project</option>{(projects.data?.items || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field></Panel>
    {projectId && <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><Panel><h2 className="mb-4 font-semibold text-white">Current files</h2>{detail.isPending ? <Loading /> : detail.isError ? <ErrorText error={detail.error} /> : <><h3 className="mb-2 text-sm font-semibold text-slate-300">PDF documents</h3><ResourceTable docs={docs} projectId={projectId} onRemove={(id) => remove.mutate(id)} canManage={canManage} /><h3 className="mb-2 mt-6 text-sm font-semibold text-slate-300">Screenshots</h3><ResourceTable docs={screenshots} projectId={projectId} onRemove={(id) => remove.mutate(id)} canManage={canManage} /></>}</Panel>
      <Panel><h2 className="mb-4 font-semibold text-white">Upload resource</h2>{canManage ? <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const form = new FormData(); form.set("file", f.get("file")); form.set("title", f.get("title")); form.set("version", f.get("version")); upload.mutate(form); }}><Field label="Title (optional)"><input name="title" className={inputClass} /></Field><Field label="Version (optional)"><input name="version" className={inputClass} /></Field><Field label="File (PDF or screenshot image)"><input name="file" type="file" accept=".pdf,image/png,image/jpeg,image/webp" required className="mt-2 w-full text-sm text-slate-400" /></Field><p className="text-xs text-slate-500">Backend limits: PDF up to 20 MB; up to 5 screenshots, 5 MB each.</p><button disabled={upload.isPending} className={buttonClass}>{upload.isPending ? "Uploading..." : "Upload"}</button></form> : <p className="text-sm text-amber-300">Uploads are restricted to Super Admin by the backend.</p>}</Panel>
    </div>}
  </>;
}

function ResourceTable({ docs, projectId, onRemove, canManage }) {
  return <div className="divide-y divide-white/5">{docs.map((doc) => <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-medium text-white">{doc.title}</p><p className="text-xs text-slate-500">{doc.originalName} · {doc.version || "no version"} · {(doc.size / 1024 / 1024).toFixed(1)} MB</p></div><div className="flex gap-2"><button className={secondaryButtonClass} onClick={() => downloadFile(`/projects/${projectId}/documents/${doc.id}/download`, doc.originalName)}>Download</button>{canManage && <button className={dangerButtonClass} onClick={() => onRemove(doc.id)}>Delete</button>}</div></div>)}{!docs.length && <p className="py-4 text-sm text-slate-500">No files uploaded.</p>}</div>;
}





