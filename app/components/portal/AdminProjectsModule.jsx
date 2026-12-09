"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound, Pencil, Power, Trash2 } from "lucide-react";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, apiUpload, downloadFile } from "../../../services";
import QuillEditor from "./QuillEditor";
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
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[95vh] w-full flex-col rounded-t-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl sm:max-h-[90vh] sm:max-w-3xl sm:rounded-2xl lg:max-w-5xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg px-2.5 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">{children}</div>
      </div>
    </div>
  );
}

const blankCred = () => ({ id: undefined, label: "", url: "", username: "", password: "", note: "" });
const blankUrl = () => ({ label: "", type: "DEMO", url: "", note: "" });
const URL_TYPES = ["DEMO", "WEBSITE", "ADMIN", "BROCHURE", "DOCS", "VIDEO", "TESTING", "OTHER"];

function Projects() {
  const client = useQueryClient();
  const role = client.getQueryData(["currentUser"])?.role;
  const canManage = role === "SUPER_ADMIN";

  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [highlightsHtml, setHighlightsHtml] = useState("");
  const [urls, setUrls] = useState([blankUrl()]);
  const [creds, setCreds] = useState([blankCred()]);
  const [imageFiles, setImageFiles] = useState([]);
  const [showCredPasswords, setShowCredPasswords] = useState({});
  const [docFiles, setDocFiles] = useState([]);
  const [formError, setFormError] = useState("");
  const [error, setError] = useState(null);
  const [revealed, setRevealed] = useState(null);

  const projects = useQuery({
    queryKey: ["adminProjects", page, q],
    queryFn: () => apiGet("/projects", { page, limit: 20, q: q || undefined }),
  });
  const products = useQuery({
    queryKey: ["adminProducts", "project-options"],
    queryFn: () => apiGet("/products", { page: 1, limit: 100 }),
  });

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setHighlightsHtml("");
    setUrls([blankUrl()]);
    setCreds([blankCred()]);
    setImageFiles([]);
    setDocFiles([]);
    setFormError("");
  };

  const save = useMutation({
    mutationFn: async ({ id, body, logo, images, docs }) => {
      const result = id ? await apiPut(`/projects/${id}`, body) : await apiPost("/projects", body);
      const projectId = id || result.item?.id;

      if (!projectId) {
        throw new Error("Project was saved, but project ID was not returned.");
      }

      if (logo && logo.size > 0) {
        const form = new FormData();
        form.append("logo", logo);
        await apiUpload(`/projects/${projectId}/logo`, form);
      }

      for (const img of images) {
        const form = new FormData();
        form.append("file", img);
        form.append("title", img.name.replace(/\.[^.]+$/, ""));
        await apiUpload(`/projects/${projectId}/documents`, form);
      }

      for (const doc of docs) {
        const form = new FormData();
        form.append("file", doc);
        form.append("title", doc.name.replace(/\.[^.]+$/, ""));
        await apiUpload(`/projects/${projectId}/documents`, form);
      }

      return result;
    },
    onSuccess: () => {
      closeForm();
      setError(null);
      client.invalidateQueries({ queryKey: ["adminProjects"] });
      client.invalidateQueries({ queryKey: ["publicResellProjects"] });
      client.invalidateQueries({ queryKey: ["publicResellProjectsAll"] });
    },
    onError: setError,
  });

  const deleteExistingDoc = useMutation({
    mutationFn: ({ projectId, docId }) => apiDelete(`/projects/${projectId}/documents/${docId}`),
    onSuccess: async (_, { projectId }) => {
      const detail = await apiGet(`/projects/${projectId}`);
      setEditing(detail.item);
      client.invalidateQueries({ queryKey: ["adminProjects"] });
    },
    onError: setError,
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }) => apiPatch(`/projects/${id}/status`, { isActive }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }),
    onError: setError,
  });

  const remove = useMutation({
    mutationFn: (id) => apiDelete(`/projects/${id}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["adminProjects"] }),
    onError: setError,
  });

  const rows = projects.data?.items || [];

  const openAdd = () => {
    setError(null);
    setFormError("");
    setEditing(null);
    setHighlightsHtml("");
    setUrls([blankUrl()]);
    setCreds([blankCred()]);
    setImageFiles([]);
    setDocFiles([]);
    setFormOpen(true);
  };

  const openEdit = async (id) => {
    try {
      const detail = await apiGet(`/projects/${id}`);
      const item = detail.item;
      setError(null);
      setFormError("");
      setEditing(item);
      setHighlightsHtml(item.highlightsHtml || "");
      const existingUrls = Array.isArray(item.urls) && item.urls.length
        ? item.urls.map((u) => ({
            label: u.label || "",
            type: u.type || "DEMO",
            url: u.url || "",
            note: u.note || "",
          }))
        : [blankUrl()];
      setUrls(existingUrls);
      const list = (item.credentials || []).map((c) => ({
        id: c.id,
        label: c.label || "",
        url: c.url || "",
        username: c.username || "",
        password: "",
        note: c.note || "",
      }));
      setCreds(list.length || !canManage ? list : [blankCred()]);
      setImageFiles([]);
      setDocFiles([]);
      setFormOpen(true);
    } catch (e) {
      setError(e);
    }
  };

  const setUrlRow = (i, key, value) =>
    setUrls((list) => list.map((u, idx) => (idx === i ? { ...u, [key]: value } : u)));
  const addUrlRow = () => setUrls((list) => (list.length >= 20 ? list : [...list, blankUrl()]));
  const removeUrlRow = (i) => setUrls((list) => list.filter((_, idx) => idx !== i));

  const setCred = (i, key, value) =>
    setCreds((list) => list.map((c, idx) => (idx === i ? { ...c, [key]: value } : c)));
  const addCred = () => setCreds((list) => (list.length >= 10 ? list : [...list, blankCred()]));
  const removeCred = (i) => setCreds((list) => list.filter((_, idx) => idx !== i));

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);

    const filledUrls = urls.filter((u) => u.label.trim() || u.url.trim());
    for (const u of filledUrls) {
      if (!u.label.trim() || !u.url.trim()) {
        setFormError("Both label and URL are required for every project link.");
        return;
      }
    }

    const body = {
      name: f.get("name"),
      productId: f.get("productId"),
      subHeading: f.get("subHeading"),
      description: f.get("description"),
      highlightsHtml: highlightsHtml || undefined,
      pricingModel: f.get("pricingModel"),
      targetAudience: f.get("targetAudience"),
      techStack: f.get("techStack"),
      notes: f.get("notes"),
      demoUrl: f.get("demoUrl"),
      testingUrl: f.get("testingUrl"),
      urls: filledUrls.map((u) => ({
        label: u.label.trim(),
        type: u.type || "DEMO",
        url: u.url.trim(),
        note: u.note.trim() || undefined,
      })),
      isActive: f.get("isActive") === "true",
      isPublicResellable: f.get("isPublicResellable") === "true",
    };

    if (canManage) {
      const filled = creds.filter((c) => c.id || c.username.trim() || c.password);
      for (const c of filled) {
        if (!c.username.trim()) {
          setFormError("Username is required for every login.");
          return;
        }
        if (!c.id && !c.password) {
          setFormError(`Password is required for new login "${c.username}".`);
          return;
        }
      }

      body.credentials = filled.map((c) => ({
        id: c.id,
        label: c.label.trim() || undefined,
        url: c.url.trim() || undefined,
        username: c.username.trim(),
        password: c.password || undefined,
        note: c.note.trim() || undefined,
      }));
    }

    const logo = f.get("logo");
    if (logo && logo.size > 2 * 1024 * 1024) {
      setFormError("Logo size must be 2 MB or less.");
      return;
    }

    for (const img of imageFiles) {
      if (img.size > 5 * 1024 * 1024) {
        setFormError(`Image "${img.name}" exceeds 5 MB limit.`);
        return;
      }
    }

    for (const doc of docFiles) {
      if (doc.size > 20 * 1024 * 1024) {
        setFormError(`PDF "${doc.name}" exceeds 20 MB limit.`);
        return;
      }
    }

    setFormError("");
    save.mutate({
      id: editing?.id,
      body,
      logo,
      images: imageFiles,
      docs: docFiles,
    });
  };

  return (
    <>
      <PageHeading
        eyebrow="Project catalog"
        title="Projects"
        description="Create and manage projects with rich feature points, multiple images, PDF documents, multiple URLs, notes, and encrypted credentials."
      />
      {error && !formOpen && <ErrorText error={error} />}
      <Panel className="w-full">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 sm:max-w-sm lg:max-w-md"
            placeholder="Search projects by name..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          {canManage && (
            <button
              type="button"
              onClick={openAdd}
              className={`${buttonClass} w-full sm:w-auto sm:shrink-0`}
            >
              + Add project
            </button>
          )}
        </div>

        {projects.isPending ? (
          <Loading />
        ) : projects.isError ? (
          <ErrorText error={projects.error} />
        ) : (
          <>
            <Table
              columns={["Project", "Category / Product", "Access", "Resources", "Status", "Actions"]}
              rows={rows}
              renderRow={(p) => (
                <tr key={p.id}>
                  <Cell>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.isPublicResellable
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {p.isPublicResellable ? "Public" : "Private"}
                      </span>
                    </div>
                    <p className="mt-0.5 max-w-[240px] truncate text-xs text-slate-500 lg:max-w-xs">
                      {p.subHeading || p.demoUrl || "No tagline"}
                    </p>
                  </Cell>
                  <Cell>
                    <p className="font-medium text-slate-900">{p.category?.name || p.product?.category?.name || "—"}</p>
                    <p className="text-xs text-slate-500">{p.product?.name || "—"}</p>
                  </Cell>
                  <Cell className="whitespace-nowrap">
                    <span className="font-medium text-slate-800">{p._count?.access || 0}</span>{" "}
                    <span className="text-xs text-slate-500">reseller(s)</span>
                  </Cell>
                  <Cell className="whitespace-nowrap">
                    <p className="text-sm font-medium text-slate-800">{p._count?.documents || 0} files</p>
                    <p className="text-xs text-slate-500">
                      {p.urls?.length || 0} URLs · {p.credentialCount || 0} logins
                    </p>
                  </Cell>
                  <Cell className="whitespace-nowrap">
                    <Badge tone={p.isActive ? "green" : "red"}>
                      {p.isActive ? "ACTIVE" : "INACTIVE"}
                    </Badge>
                  </Cell>
                  <Cell className="whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Edit project"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => openEdit(p.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Pencil size={15} />
                      </button>
                      {canManage && (
                        <button
                          type="button"
                          title="Reveal credentials"
                          aria-label={`Reveal credentials for ${p.name}`}
                          onClick={async () => {
                            try {
                              setRevealed(await apiGet(`/projects/${p.id}/credentials/reveal`));
                            } catch (e) {
                              setError(e);
                            }
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <KeyRound size={15} />
                        </button>
                      )}
                      {canManage && (
                        <>
                          <button
                            type="button"
                            title={p.isActive ? "Deactivate project" : "Activate project"}
                            aria-label={p.isActive ? `Deactivate ${p.name}` : `Activate ${p.name}`}
                            onClick={() => toggle.mutate({ id: p.id, isActive: !p.isActive })}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-white transition ${
                              p.isActive
                                ? "border-slate-200 text-emerald-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                                : "border-slate-200 text-slate-500 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                            }`}
                          >
                            <Power size={15} />
                          </button>
                          <button
                            type="button"
                            title="Delete project"
                            aria-label={`Delete ${p.name}`}
                            onClick={() => remove.mutate(p.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/60 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100 hover:text-rose-700"
                          >
                            <Trash2 size={15} />
                          </button>
                        </>
                      )}
                    </div>
                  </Cell>
                </tr>
              )}
              empty="No projects found."
            />
            <Pager page={page} totalPages={projects.data?.meta?.totalPages || 1} onChange={setPage} />
          </>
        )}
      </Panel>

      {formOpen && (
        <ProjectModal title={editing ? "Edit project" : "Add project"} onClose={closeForm}>
          {(formError || error) && (
            <div className="mb-4">
              {formError ? (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {formError}
                </p>
              ) : (
                <ErrorText error={error} />
              )}
            </div>
          )}

          <form className="space-y-6" onSubmit={submit}>
            {/* Section 1: Core Details */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                1. Basic Information
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Project name">
                  <input
                    name="name"
                    required
                    minLength={2}
                    defaultValue={editing?.name || ""}
                    placeholder="e.g. Dronacharya School ERP"
                    className={inputClass}
                  />
                </Field>
                <Field label="Category / Product">
                  <select name="productId" required defaultValue={editing?.productId || ""} className={inputClass}>
                    <option value="" disabled>
                      Select a product / category
                    </option>
                    {(products.data?.items || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.category?.name ? `${p.category.name} — ${p.name}` : p.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Sub-heading / Tagline">
                <input
                  name="subHeading"
                  defaultValue={editing?.subHeading || ""}
                  maxLength={250}
                  placeholder="Short one-line value proposition for cards"
                  className={inputClass}
                />
              </Field>

              <Field label="Short Description">
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={editing?.description || ""}
                  placeholder="Brief overview of what this software solves..."
                  className={inputClass}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Target Audience">
                  <input
                    name="targetAudience"
                    defaultValue={editing?.targetAudience || ""}
                    placeholder="e.g. Schools, Colleges, Institutes"
                    className={inputClass}
                  />
                </Field>
                <Field label="Tech Stack">
                  <input
                    name="techStack"
                    defaultValue={editing?.techStack || ""}
                    placeholder="e.g. Next.js, Node.js, MongoDB"
                    className={inputClass}
                  />
                </Field>
                <Field label="Pricing Model">
                  <input
                    name="pricingModel"
                    defaultValue={editing?.pricingModel || ""}
                    placeholder="e.g. Annual / One-time License"
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Show on Landing & Resell Page">
                  <select
                    name="isPublicResellable"
                    defaultValue={String(editing?.isPublicResellable ?? true)}
                    className={inputClass}
                  >
                    <option value="true">Yes (Public)</option>
                    <option value="false">No (Private)</option>
                  </select>
                </Field>
                <Field label="Status">
                  <select name="isActive" defaultValue={String(editing?.isActive ?? true)} className={inputClass}>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </Field>
              </div>
            </div>

            {/* Section 2: Rich Highlights with Quill */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  2. Project Points & Key Features (Quill Editor)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Write bullet points, module breakdowns, and key selling points shown on the project detail page.
                </p>
              </div>
              <QuillEditor value={highlightsHtml} onChange={setHighlightsHtml} />
            </div>

            {/* Section 3: Notes */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                3. Project Notes & Reseller Guidelines
              </h3>
              <Field label="Notes (optional)">
                <textarea
                  name="notes"
                  rows={3}
                  defaultValue={editing?.notes || ""}
                  placeholder="Important onboarding notes, setup steps, or reseller instructions..."
                  className={inputClass}
                />
              </Field>
            </div>

            {/* Section 4: Multiple URLs */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    4. Project URLs (Multiple Links)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Add Demo URL, Admin Panel, Website, Video, Docs, or Testing links with optional notes.
                  </p>
                </div>
                <button type="button" onClick={addUrlRow} disabled={urls.length >= 20} className={secondaryButtonClass}>
                  + Add URL
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Primary Demo URL (optional)">
                  <input name="demoUrl" type="url" defaultValue={editing?.demoUrl || ""} placeholder="https://demo.example.com" className={inputClass} />
                </Field>
                <Field label="Primary Testing URL (optional)">
                  <input name="testingUrl" type="url" defaultValue={editing?.testingUrl || ""} placeholder="https://test.example.com" className={inputClass} />
                </Field>
              </div>

              <div className="space-y-2.5">
                {urls.map((u, i) => (
                  <div key={i} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-[130px_1fr_1.4fr_1fr_auto] lg:items-end">
                    <Field label="Type">
                      <select value={u.type} onChange={(e) => setUrlRow(i, "type", e.target.value)} className={inputClass}>
                        {URL_TYPES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Label">
                      <input value={u.label} onChange={(e) => setUrlRow(i, "label", e.target.value)} placeholder="e.g. Live Demo" className={inputClass} />
                    </Field>
                    <Field label="URL">
                      <input type="url" value={u.url} onChange={(e) => setUrlRow(i, "url", e.target.value)} placeholder="https://..." className={inputClass} />
                    </Field>
                    <Field label="Note (optional)">
                      <input value={u.note} onChange={(e) => setUrlRow(i, "note", e.target.value)} placeholder="e.g. Student portal" className={inputClass} />
                    </Field>
                    <button type="button" onClick={() => removeUrlRow(i)} className={dangerButtonClass}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 5: Logo, Multiple Images & Multiple PDFs */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                5. Media, Multiple Images & PDF Documents
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Project Logo (max 2 MB)">
                  <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" className="mt-2 w-full text-xs text-slate-600" />
                  {editing?.logoUrl && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700">Logo uploaded. Select file to replace.</p>
                  )}
                </Field>

                <Field label="Multiple Project Images (max 5 MB each)">
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
                    className="mt-2 w-full text-xs text-slate-600"
                  />
                  {imageFiles.length > 0 && (
                    <p className="mt-1.5 text-xs font-medium text-blue-700">{imageFiles.length} image(s) queued to upload</p>
                  )}
                </Field>

                <Field label="Multiple PDFs / Brochures (max 20 MB each)">
                  <input
                    type="file"
                    multiple
                    accept=".pdf"
                    onChange={(e) => setDocFiles(Array.from(e.target.files || []))}
                    className="mt-2 w-full text-xs text-slate-600"
                  />
                  {docFiles.length > 0 && (
                    <p className="mt-1.5 text-xs font-medium text-blue-700">{docFiles.length} PDF(s) queued to upload</p>
                  )}
                </Field>
              </div>

              {editing && (editing.screenshots?.length > 0 || editing.documents?.length > 0) && (
                <div className="grid gap-4 border-t border-slate-200 pt-3 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-600">
                      Uploaded Images ({editing.screenshots?.length || 0})
                    </p>
                    <div className="space-y-1.5">
                      {(editing.screenshots || []).map((img) => (
                        <div key={img.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                          <span className="truncate font-medium text-slate-800">{img.title || img.originalName}</span>
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => deleteExistingDoc.mutate({ projectId: editing.id, docId: img.id })}
                              className="font-semibold text-rose-600 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      ))}
                      {!editing.screenshots?.length && <p className="text-xs text-slate-400">No images uploaded.</p>}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase text-slate-600">
                      Uploaded Documents ({editing.documents?.length || 0})
                    </p>
                    <div className="space-y-1.5">
                      {(editing.documents || []).map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                          <span className="truncate font-medium text-slate-800">{doc.title || doc.originalName}</span>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() => downloadFile(`/projects/${editing.id}/documents/${doc.id}/download`, doc.originalName)}
                              className="font-semibold text-blue-600 hover:underline"
                            >
                              Download
                            </button>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => deleteExistingDoc.mutate({ projectId: editing.id, docId: doc.id })}
                                className="font-semibold text-rose-600 hover:underline"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      {!editing.documents?.length && <p className="text-xs text-slate-400">No PDFs uploaded.</p>}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 6: Multiple Credentials */}
            {canManage ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                      6. Credentials & Access Notes
                    </h3>
                    <p className="text-xs text-slate-500">
                      Add multiple login credentials with optional URL and note{editing ? ". Leave password blank to keep existing." : "."} Stored AES-256 encrypted.
                    </p>
                  </div>
                  <button type="button" onClick={addCred} disabled={creds.length >= 10} className={secondaryButtonClass}>
                    + Add login
                  </button>
                </div>
                <div className="space-y-3">
                  {creds.length === 0 && (
                    <p className="text-sm text-slate-500">No logins. Use &quot;Add login&quot; to create one.</p>
                  )}
                  {creds.map((c, i) => (
                    <div
                      key={c.id ?? `new-${i}`}
                      className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_1fr_1fr_auto] lg:items-end"
                    >
                      <Field label="Label">
                        <input value={c.label} onChange={(e) => setCred(i, "label", e.target.value)} placeholder="e.g. Admin" className={inputClass} />
                      </Field>
                      <Field label="Login URL (optional)">
                        <input type="url" value={c.url} onChange={(e) => setCred(i, "url", e.target.value)} placeholder="https://..." className={inputClass} />
                      </Field>
                      <Field label="Username">
                        <input value={c.username} onChange={(e) => setCred(i, "username", e.target.value)} autoComplete="off" className={inputClass} />
                      </Field>
                      <Field label={c.id ? "Password (blank = keep)" : "Password"}>
                        <div className="relative">
                          <input type={showCredPasswords[i] ? "text" : "password"} value={c.password} onChange={(e) => setCred(i, "password", e.target.value)} autoComplete="new-password" className={`${inputClass} pr-10`} />
                          <button
                            type="button"
                            onClick={() => setShowCredPasswords((prev) => ({ ...prev, [i]: !prev[i] }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            aria-label={showCredPasswords[i] ? "Hide password" : "Show password"}
                          >
                            {showCredPasswords[i] ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                      </Field>
                      <Field label="Note (optional)">
                        <input value={c.note} onChange={(e) => setCred(i, "note", e.target.value)} placeholder="e.g. Role note" className={inputClass} />
                      </Field>
                      <button type="button" onClick={() => removeCred(i)} className={dangerButtonClass}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-amber-700">Project changes are restricted to Super Admin by the backend.</p>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeForm} className={`${secondaryButtonClass} w-full sm:w-auto`}>
                Cancel
              </button>
              {canManage && (
                <button disabled={save.isPending} className={`${buttonClass} w-full sm:w-auto`}>
                  {save.isPending ? "Saving..." : editing ? "Save project" : "Create project"}
                </button>
              )}
            </div>
          </form>
        </ProjectModal>
      )}

      {revealed && (
        <ProjectModal title="Revealed credentials" onClose={() => setRevealed(null)}>
          <div className="space-y-3">
            {(revealed.credentials || []).map((c) => (
              <div key={c.id} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-slate-900">
                {c.label && <p className="mb-1 font-bold text-slate-900">{c.label}</p>}
                {c.url && (
                  <p className="mb-1 text-xs">
                    URL:{" "}
                    <a href={c.url} target="_blank" rel="noreferrer" className="text-blue-700 underline break-all">
                      {c.url}
                    </a>
                  </p>
                )}
                <p>
                  Username: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs break-all">{c.username}</code>
                </p>
                <p className="mt-1">
                  Password: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs break-all">{c.password}</code>
                </p>
                {c.note && <p className="mt-1.5 text-xs text-slate-600">Note: {c.note}</p>}
              </div>
            ))}
            <button type="button" onClick={() => setRevealed(null)} className={`${secondaryButtonClass} w-full sm:w-auto`}>
              Hide
            </button>
          </div>
        </ProjectModal>
      )}
    </>
  );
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

  return (
    <>
      <PageHeading eyebrow="Project resources" title="Documents & Resources" description="Upload project PDFs and screenshots. Download access follows the backend’s project access rules." />
      {error && <ErrorText error={error} />}
      <Panel className="mb-5">
        <Field label="Choose project">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass}>
            <option value="">Select a project</option>
            {(projects.data?.items || []).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>
      </Panel>
      {projectId && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Panel>
            <h2 className="mb-4 text-lg font-bold text-slate-900">Current files</h2>
            {detail.isPending ? (
              <Loading />
            ) : detail.isError ? (
              <ErrorText error={detail.error} />
            ) : (
              <>
                <h3 className="mb-2 text-sm font-semibold text-slate-700">PDF documents</h3>
                <ResourceTable docs={docs} projectId={projectId} onRemove={(id) => remove.mutate(id)} canManage={canManage} />
                <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-700">Screenshots / Images</h3>
                <ResourceTable docs={screenshots} projectId={projectId} onRemove={(id) => remove.mutate(id)} canManage={canManage} />
              </>
            )}
          </Panel>
          <Panel>
            <h2 className="mb-4 text-lg font-bold text-slate-900">Upload resource</h2>
            {canManage ? (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const form = new FormData();
                  form.set("file", f.get("file"));
                  form.set("title", f.get("title"));
                  form.set("version", f.get("version"));
                  upload.mutate(form);
                }}
              >
                <Field label="Title (optional)"><input name="title" className={inputClass} /></Field>
                <Field label="Version (optional)"><input name="version" className={inputClass} /></Field>
                <Field label="File (PDF or image)">
                  <input name="file" type="file" accept=".pdf,image/png,image/jpeg,image/webp" required className="mt-2 w-full text-sm text-slate-600" />
                </Field>
                <p className="text-xs text-slate-500">Backend limits: PDF up to 20 MB; up to 10 images, 5 MB each.</p>
                <button disabled={upload.isPending} className={buttonClass}>{upload.isPending ? "Uploading..." : "Upload"}</button>
              </form>
            ) : (
              <p className="text-sm text-amber-700">Uploads are restricted to Super Admin by the backend.</p>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}

function ResourceTable({ docs, projectId, onRemove, canManage }) {
  return (
    <div className="divide-y divide-slate-200">
      {docs.map((doc) => (
        <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div>
            <p className="font-semibold text-slate-900">{doc.title}</p>
            <p className="text-xs text-slate-500">
              {doc.originalName} · {doc.version || "no version"} · {(doc.size / 1024 / 1024).toFixed(1)} MB
            </p>
          </div>
          <div className="flex gap-2">
            <button className={secondaryButtonClass} onClick={() => downloadFile(`/projects/${projectId}/documents/${doc.id}/download`, doc.originalName)}>
              Download
            </button>
            {canManage && (
              <button className={dangerButtonClass} onClick={() => onRemove(doc.id)}>
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
      {!docs.length && <p className="py-4 text-sm text-slate-500">No files uploaded.</p>}
    </div>
  );
}
