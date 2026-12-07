"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, apiUpload, downloadFile } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

export default function AdminProjectsModule({ module }) {
  return module === "documents" ? <Documents /> : <Projects />;
}


function ProjectModal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[95vh] w-full flex-col rounded-t-2xl border border-white/10 bg-slate-900 shadow-2xl sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl lg:max-w-4xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
          <h2 className="font-semibold text-white">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md px-2 py-1 text-slate-400 hover:bg-white/10 hover:text-white">✕</button>
        </div>
        <div className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
      </div>
    </div>
  );
}

const blankCred = () => ({ id: undefined, label: "", username: "", password: "" });

function Projects() {
  const client = useQueryClient();
  const role = client.getQueryData(["currentUser"])?.role;
  const canManage = role === "SUPER_ADMIN";
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [creds, setCreds] = useState([blankCred()]);
  const [formError, setFormError] = useState("");
  const [error, setError] = useState(null);
  const [revealed, setRevealed] = useState(null);
  const projects = useQuery({ queryKey: ["adminProjects", page, q], queryFn: () => apiGet("/projects", { page, limit: 20, q: q || undefined }) });
  const products = useQuery({ queryKey: ["adminProducts", "project-options"], queryFn: () => apiGet("/products", { page: 1, limit: 100 }) });
  const closeForm = () => { setFormOpen(false); setEditing(null); setFormError(""); };
  const save = useMutation({
  mutationFn: async ({ id, body, logo }) => {
    // Create or update project first
    const result = id
      ? await apiPut(`/projects/${id}`, body)
      : await apiPost("/projects", body);

    const projectId = id || result.item?.id;

    if (!projectId) {
      throw new Error("Project was saved, but project ID was not returned.");
    }

    // Upload logo separately
    if (logo && logo.size > 0) {
      const form = new FormData();
      form.append("logo", logo);

      await apiUpload(`/projects/${projectId}/logo`, form);
    }

    return result;
  },

  onSuccess: () => {
    closeForm();
    setError(null);

    client.invalidateQueries({
      queryKey: ["adminProjects"],
    });

    client.invalidateQueries({
      queryKey: ["publicResellProjects"],
    });
  },

  onError: setError,
  });

  const toggle = useMutation({ mutationFn: ({ id, isActive }) => apiPatch(`/projects/${id}/status`, { isActive }), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }), onError: setError });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/projects/${id}`), onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }), onError: setError });
  const rows = projects.data?.items || [];

  const openAdd = () => { setError(null); setFormError(""); setEditing(null); setCreds([blankCred()]); setFormOpen(true); };
  const openEdit = async (id) => {
    try {
      const detail = await apiGet(`/projects/${id}`);
      setError(null); setFormError(""); setEditing(detail.item);
      const list = (detail.item.credentials || []).map((c) => ({ id: c.id, label: c.label || "", username: c.username, password: "" }));
      setCreds(list.length || !canManage ? list : [blankCred()]);
      setFormOpen(true);
    } catch (e) { setError(e); }
  };
  const setCred = (i, key, value) => setCreds((list) => list.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)));
  const addCred = () => setCreds((list) => (list.length >= 10 ? list : [...list, blankCred()]));
  const removeCred = (i) => setCreds((list) => list.filter((_, idx) => idx !== i));

  const submit = (e) => {
  e.preventDefault();

  const f = new FormData(e.currentTarget);

  const body = {
    name: f.get("name"),
    productId: f.get("productId"),
    subHeading: f.get("subHeading"),
    description: f.get("description"),
    demoUrl: f.get("demoUrl"),
    testingUrl: f.get("testingUrl"),
    isActive: f.get("isActive") === "true",
    isPublicResellable:
      f.get("isPublicResellable") === "true",
  };

  if (canManage) {
    const filled = creds.filter(
      (c) => c.id || c.username.trim() || c.password
    );

    for (const c of filled) {
      if (!c.username.trim()) {
        setFormError("Username is required for every login.");
        return;
      }

      if (!c.id && !c.password) {
        setFormError(
          `Password is required for new login "${c.username}".`
        );
        return;
      }
    }

    body.credentials = filled.map((c) => ({
      id: c.id,
      label: c.label.trim() || undefined,
      username: c.username.trim(),
      password: c.password || undefined,
    }));
  }

  const logo = f.get("logo");

  if (logo && logo.size > 2 * 1024 * 1024) {
    setFormError("Logo size must be 2 MB or less.");
    return;
  }

  setFormError("");

  save.mutate({
    id: editing?.id,
    body,
    logo,
  });
  };

  return <><PageHeading eyebrow="Project catalog" title="Projects" description="Create and manage projects, demo links, testing URLs and encrypted credentials. Admins can view records; Super Admin controls changes." />
    {error && !formOpen && <ErrorText error={error} />}
    <Panel className="w-full">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input className={`${inputClass} w-full sm:max-w-sm lg:max-w-md`} placeholder="Search projects" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        {canManage && <button type="button" onClick={openAdd} className={`${buttonClass} w-full sm:w-auto sm:shrink-0`}>+ Add project</button>}
      </div>
      {projects.isPending ? <Loading /> : projects.isError ? <ErrorText error={projects.error} /> : <>
        <div className="-mx-4 overflow-x-auto sm:mx-0">
          <Table columns={["Project", "Product", "Access", "Resources", "Status", "Actions"]} rows={rows} renderRow={(p) => <tr key={p.id}><Cell><p className="font-medium text-white">{p.name}</p><p className="max-w-[220px] truncate text-xs text-slate-500 lg:max-w-xs xl:max-w-md">{p.demoUrl || "No demo URL"}</p></Cell><Cell>{p.product?.name}</Cell><Cell>{p._count?.access || 0} reseller(s)</Cell><Cell>{p._count?.documents || 0} files{p.credentialCount ? ` · ${p.credentialCount} login(s)` : ""}</Cell><Cell><Badge tone={p.isActive ? "green" : "red"}>{p.isActive ? "ACTIVE" : "INACTIVE"}</Badge></Cell><Cell><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} onClick={() => openEdit(p.id)}>Edit</button>{canManage && <button className={secondaryButtonClass} onClick={async () => { try { setRevealed(await apiGet(`/projects/${p.id}/credentials/reveal`)); } catch (e) { setError(e); } }}>Reveal credentials</button>}{canManage && <><button className={secondaryButtonClass} onClick={() => toggle.mutate({ id: p.id, isActive: !p.isActive })}>{p.isActive ? "Deactivate" : "Activate"}</button><button className={dangerButtonClass} onClick={() => remove.mutate(p.id)}>Delete</button></>}</div></Cell></tr>} empty="No projects found." />
        </div>
        <Pager page={page} totalPages={projects.data?.meta?.totalPages || 1} onChange={setPage} />
      </>}
    </Panel>

    {formOpen && <ProjectModal title={editing ? "Edit project" : "Add project"} onClose={closeForm}>
      {(formError || error) && <div className="mb-4">{formError ? <p role="alert" className="text-sm text-red-300">{formError}</p> : <ErrorText error={error} />}</div>}
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project name"><input name="name" required minLength={2} defaultValue={editing?.name || ""} className={inputClass} /></Field>
          <Field label="Product"><select name="productId" required defaultValue={editing?.productId || ""} className={inputClass}><option value="" disabled>Select a product</option>{(products.data?.items || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        </div>
        <Field label="Description"><textarea name="description" rows={3} defaultValue={editing?.description || ""} className={inputClass} /></Field>
        <Field label="Project sub heading">
        <input name="subHeading" defaultValue={editing?.subHeading || ""}
        maxLength={250} placeholder="Enter project sub heading" className={inputClass}/>
        </Field>

        <Field label="Project logo">
        <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 w-full text-sm text-slate-400"/>
        <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP. Maximum file size: 2 MB.</p>
        {editing?.logoUrl && (
        <p className="mt-2 text-xs text-green-300">
        Existing logo is uploaded. Select another file to replace it.
        </p>)}
        </Field>

        <Field label="Show in What We Resell section">
        <select name="isPublicResellable" defaultValue={String(editing?.isPublicResellable ?? false)} className={inputClass}>
        <option value="true">Yes</option>
    <option value="false">No</option>
  </select>
</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Demo URL"><input name="demoUrl" type="url" defaultValue={editing?.demoUrl || ""} className={inputClass} /></Field>
          <Field label="Testing URL"><input name="testingUrl" type="url" defaultValue={editing?.testingUrl || ""} className={inputClass} /></Field>
        </div>
        <Field label="Status"><select name="isActive" defaultValue={String(editing?.isActive ?? true)} className={inputClass}><option value="true">Active</option><option value="false">Inactive</option></select></Field>

        {canManage ? <div className="rounded-lg border border-white/10 p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="text-sm font-semibold text-white">Testing logins</h3><p className="text-xs text-slate-500">Add one or more username/password pairs{editing ? ". Leave password blank to keep the existing one." : "."} Passwords are stored encrypted.</p></div>
            <button type="button" onClick={addCred} disabled={creds.length >= 10} className={secondaryButtonClass}>+ Add login</button>
          </div>
          <div className="space-y-3">
            {creds.length === 0 && <p className="text-sm text-slate-500">No logins. Use &quot;Add login&quot; to create one.</p>}
            {creds.map((c, i) => <div key={c.id ?? `new-${i}`} className="grid gap-3 rounded-lg bg-white/5 p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
              <Field label="Label (optional)"><input value={c.label} onChange={(e) => setCred(i, "label", e.target.value)} placeholder="e.g. Admin" className={inputClass} /></Field>
              <Field label="Username"><input value={c.username} onChange={(e) => setCred(i, "username", e.target.value)} autoComplete="off" className={inputClass} /></Field>
              <Field label={c.id ? "Password (blank = keep)" : "Password"}><input type="password" value={c.password} onChange={(e) => setCred(i, "password", e.target.value)} autoComplete="new-password" className={inputClass} /></Field>
              <button type="button" onClick={() => removeCred(i)} className={`${dangerButtonClass} w-full sm:col-span-2 lg:col-span-1 lg:w-auto`}>Remove</button>
            </div>)}
          </div>
        </div> : <p className="text-xs text-amber-300">Project changes are restricted to Super Admin by the backend.</p>}

        <div className="flex flex-col-reverse gap-2 border-t border-white/10 pt-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={closeForm} className={`${secondaryButtonClass} w-full sm:w-auto`}>Cancel</button>
          {canManage && <button disabled={save.isPending} className={`${buttonClass} w-full sm:w-auto`}>{save.isPending ? "Saving..." : editing ? "Save project" : "Create project"}</button>}
        </div>
      </form>
    </ProjectModal>}

    {revealed && <ProjectModal title="Revealed credentials" onClose={() => setRevealed(null)}>
      <div className="space-y-3">
        {(revealed.credentials || []).map((c) => <div key={c.id} className="rounded-lg border border-amber-500/20 bg-amber-950/20 p-4 text-sm">
          {c.label && <p className="mb-1 font-semibold text-amber-100">{c.label}</p>}
          <p>Username: <code className="break-all">{c.username}</code></p>
          <p className="mt-1">Password: <code className="break-all">{c.password}</code></p>
        </div>)}
        <button type="button" onClick={() => setRevealed(null)} className={`${secondaryButtonClass} w-full sm:w-auto`}>Hide</button>
      </div>
    </ProjectModal>}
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





