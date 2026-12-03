"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

const STATUSES = ["NEW", "CONTACTED", "INTERESTED", "FOLLOW_UP", "CONVERTED", "LOST"];
const SOURCES = ["REFERRAL", "WEBSITE", "SOCIAL_MEDIA", "CALL", "EVENT", "OTHER"];

export default function ResellerLeads({ module }) {
  const followUpsOnly = module === "follow-ups";
  const client = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [error, setError] = useState(null);
  const projects = useQuery({ queryKey: ["myProjectsForLeads"], queryFn: () => apiGet("/reseller/projects", { page: 1, limit: 100 }) });
  const leads = useQuery({ queryKey: ["myLeads", page, q, status], queryFn: () => apiGet("/reseller/leads", { page: followUpsOnly ? 1 : page, limit: followUpsOnly ? 100 : 20, q: q || undefined, status: status || undefined }) });
  const detail = useQuery({ queryKey: ["myLeadDetail", selectedLead], queryFn: () => apiGet(`/reseller/leads/${selectedLead}`), enabled: !!selectedLead });
  const invalidate = () => { client.invalidateQueries({ queryKey: ["myLeads"] }); client.invalidateQueries({ queryKey: ["myLeadDetail"] }); client.invalidateQueries({ queryKey: ["resellerDashboard"] }); };
  const save = useMutation({
    mutationFn: ({ mode, id, body }) => mode === "create" ? apiPost("/reseller/leads", body) : mode === "edit" ? apiPut(`/reseller/leads/${id}`, body) : mode === "activity" ? apiPost(`/reseller/leads/${id}/activities`, body) : apiPatch(`/reseller/leads/${id}/status`, body),
    onSuccess: () => { setForm(null); setError(null); invalidate(); }, onError: setError,
  });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/reseller/leads/${id}`), onSuccess: invalidate, onError: setError });
  const allRows = leads.data?.items || [];
  const rows = followUpsOnly ? [...allRows].filter((lead) => lead.followUpDate || lead.status === "FOLLOW_UP").sort((a, b) => new Date(a.followUpDate || 0) - new Date(b.followUpDate || 0)) : allRows;
  const openForm = (mode, lead = null) => setForm({ mode, lead });
  const pageTitle = followUpsOnly ? "Follow-ups" : "My Leads";
  return <><PageHeading eyebrow="Private reseller workspace" title={pageTitle} description={followUpsOnly ? "Scheduled reminders attached to your own leads." : "Add and manage your customer leads. Only your account can read these records."} action={!followUpsOnly && <button className={buttonClass} onClick={() => openForm("create")}>Add lead</button>} />
    {error && <ErrorText error={error} />}
    {form && <LeadForm state={form} projects={projects.data?.items || []} pending={save.isPending} onCancel={() => setForm(null)} onSave={(body) => save.mutate({ mode: form.mode, id: form.lead?.id, body })} />}
    {!followUpsOnly && <div className="mb-4 flex flex-wrap gap-3"><input className={`${inputClass} max-w-sm`} placeholder="Search your leads" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /><select className="w-48 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>}
    {leads.isPending ? <Loading /> : leads.isError ? <ErrorText error={leads.error} /> : <Panel><Table columns={["Customer", "Company", "Contact", "Project", "Status", "Follow-up", "Actions"]} rows={rows} renderRow={(lead) => <tr key={lead.id}>
      <Cell><button className="font-semibold text-blue-300 hover:underline" onClick={() => setSelectedLead(lead.id)}>{lead.customerName}</button><p className="text-xs text-slate-500">Added {new Date(lead.createdAt).toLocaleDateString()}</p></Cell>
      <Cell>{lead.companyName || "—"}</Cell><Cell><p>{lead.email || "—"}</p><p className="text-xs text-slate-500">{lead.mobile || ""}</p></Cell><Cell>{lead.project?.name || lead.product?.name || "—"}</Cell>
      <Cell><Badge tone={lead.status === "CONVERTED" ? "green" : lead.status === "LOST" ? "red" : lead.status === "FOLLOW_UP" ? "amber" : "default"}>{lead.status}</Badge></Cell><Cell>{lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "—"}</Cell>
      <Cell><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} onClick={() => openForm("edit", lead)} disabled={lead.status === "CONVERTED"}>Edit</button><button className={secondaryButtonClass} onClick={() => openForm("activity", lead)}>Add follow-up</button><button className={secondaryButtonClass} onClick={() => openForm("status", lead)} disabled={lead.status === "CONVERTED"}>Update status</button><button className={buttonClass} onClick={() => openForm("convert", lead)} disabled={lead.status === "CONVERTED"}>Record sale</button><button className={dangerButtonClass} onClick={() => remove.mutate(lead.id)} disabled={lead.status === "CONVERTED" || remove.isPending}>Delete</button></div></Cell>
    </tr>} empty={followUpsOnly ? "No scheduled follow-ups found." : "You have not added any leads."} />{!followUpsOnly && <Pager page={page} totalPages={leads.data?.meta?.totalPages || 1} onChange={setPage} />}{followUpsOnly && (leads.data?.meta?.total || 0) > 100 && <p className="mt-3 text-xs text-amber-300">Showing the first 100 records. Backend follow-up date filtering is not available.</p>}</Panel>}
    {selectedLead && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedLead(null); }}><Panel className="max-h-[85vh] w-full max-w-2xl overflow-y-auto"><div className="mb-4 flex justify-between"><h2 className="text-xl font-bold text-white">Lead activity</h2><button className={secondaryButtonClass} onClick={() => setSelectedLead(null)}>Close</button></div>{detail.isPending ? <Loading /> : detail.isError ? <ErrorText error={detail.error} /> : <><p className="text-white">{detail.data.item.customerName}</p><p className="mt-1 text-sm text-slate-400">{detail.data.item.email} · {detail.data.item.mobile}</p><div className="mt-4 space-y-3">{(detail.data.item.activities || []).map((activity) => <div key={activity.id} className="rounded-lg bg-slate-950 p-3"><p className="text-sm text-slate-200">{activity.note || `${activity.fromStatus || "Created"} → ${activity.toStatus || "Activity"}`}</p><p className="mt-1 text-xs text-slate-500">{new Date(activity.createdAt).toLocaleString()}</p></div>)}</div></>}</Panel></div>}
  </>;
}

function LeadForm({ state, projects, pending, onCancel, onSave }) {
  const { mode, lead } = state;
  const title = { create: "Add a lead", edit: "Edit lead", activity: "Schedule a follow-up", status: "Update lead status", convert: "Record a sale" }[mode];
  const projectList = projects.map((p) => ({ id: p.id, name: p.name, productId: p.product?.id }));
  const handleSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const value = (name) => f.get(name) || undefined;
    const followUpDate = value("followUpDate");
    if (mode === "activity") return onSave({ note: value("note"), followUpDate });
    if (mode === "status") return onSave({ status: value("status"), note: value("note"), lostReason: value("lostReason"), followUpDate });
    if (mode === "convert") return onSave({ status: "CONVERTED", sale: { saleDate: value("saleDate"), amount: value("amount"), notes: value("notes"), projectId: lead.projectId || value("projectId"), productId: lead.productId || value("productId") } });
    const projectId = value("projectId");
    const project = projectList.find((p) => String(p.id) === String(projectId));
    return onSave({ customerName: value("customerName"), companyName: value("companyName"), email: value("email"), mobile: value("mobile"), projectId, productId: project?.productId || lead?.productId, source: value("source") || "OTHER", description: value("description"), followUpDate, ...(mode === "create" ? { status: "NEW" } : {}) });
  };
  return <div className="mb-5 rounded-xl border border-blue-500/20 bg-slate-900 p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-white">{title}</h2><button type="button" onClick={onCancel} className={secondaryButtonClass}>Close</button></div>
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
      {(mode === "create" || mode === "edit") && <>
        <Field label="Customer name"><input name="customerName" required minLength={2} defaultValue={lead?.customerName || ""} className={inputClass} /></Field>
        <Field label="Company name"><input name="companyName" defaultValue={lead?.companyName || ""} className={inputClass} /></Field>
        <Field label="Email"><input name="email" type="email" defaultValue={lead?.email || ""} className={inputClass} /></Field>
        <Field label="Mobile"><input name="mobile" type="tel" defaultValue={lead?.mobile || ""} className={inputClass} /></Field>
        <Field label="Assigned project"><select name="projectId" defaultValue={lead?.projectId || ""} className={inputClass}><option value="">No project</option>{projectList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Source"><select name="source" defaultValue={lead?.source || "OTHER"} className={inputClass}>{SOURCES.map((source) => <option key={source}>{source}</option>)}</select></Field>
        <Field label="Follow-up date"><input name="followUpDate" type="date" defaultValue={lead?.followUpDate?.slice(0, 10) || ""} className={inputClass} /></Field>
        <Field label="Description"><input name="description" defaultValue={lead?.description || ""} className={inputClass} /></Field>
        <p className="text-xs text-slate-500 sm:col-span-2">Enter at least one contact method: email or mobile. Any selected project must already be assigned to you.</p>
      </>}
      {mode === "activity" && <><Field label="Follow-up note" className="sm:col-span-2"><textarea name="note" required minLength={1} rows={3} className={inputClass} /></Field><Field label="Next follow-up date"><input name="followUpDate" type="date" className={inputClass} /></Field></>}
      {mode === "status" && <><Field label="New status"><select name="status" defaultValue="FOLLOW_UP" className={inputClass}>{STATUSES.filter((s) => s !== "CONVERTED").map((s) => <option key={s}>{s}</option>)}</select></Field><Field label="Follow-up date"><input name="followUpDate" type="date" defaultValue={lead?.followUpDate?.slice(0, 10) || ""} className={inputClass} /></Field><Field label="Note"><input name="note" className={inputClass} /></Field><Field label="Lost reason (required for LOST)"><input name="lostReason" className={inputClass} /></Field></>}
      {mode === "convert" && <><Field label="Sale date"><input name="saleDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className={inputClass} /></Field><Field label="Sale amount"><input name="amount" type="number" min="0.01" step="0.01" required className={inputClass} /></Field><Field label="Project sold"><select name="projectId" required defaultValue={lead?.projectId || ""} className={inputClass}><option value="">Select an assigned project</option>{projectList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field><Field label="Notes"><input name="notes" className={inputClass} /></Field><p className="text-xs text-slate-500 sm:col-span-2">Recording a sale converts this lead. The backend creates the sale and commission using your private lead.</p></>}
      <div className="flex gap-2 sm:col-span-2"><button className={buttonClass} disabled={pending}>{pending ? "Saving..." : mode === "convert" ? "Record sale" : "Save"}</button><button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancel</button></div>
    </form>
  </div>;
}



