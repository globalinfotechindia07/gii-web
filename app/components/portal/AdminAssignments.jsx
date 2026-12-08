"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

export default function AdminAssignments() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const rows = useQuery({ queryKey: ["projectAssignments", page], queryFn: () => apiGet("/access", { page, limit: 20 }) });
  const projects = useQuery({ queryKey: ["assignmentProjects"], queryFn: () => apiGet("/projects", { page: 1, limit: 100 }) });
  const resellers = useQuery({ queryKey: ["assignmentResellers"], queryFn: () => apiGet("/resellers", { approvalStatus: "APPROVED", emailStatus: "VERIFIED", page: 1, limit: 100 }) });
  const invalidate = () => client.invalidateQueries({ queryKey: ["projectAssignments"] });
  const assign = useMutation({ mutationFn: (body) => apiPost("/access/assign", body), onSuccess: invalidate, onError: setError });
  const update = useMutation({ mutationFn: ({ id, isEnabled }) => apiPatch(`/access/${id}`, { isEnabled }), onSuccess: invalidate, onError: setError });
  const remove = useMutation({ mutationFn: (id) => apiDelete(`/access/${id}`), onSuccess: invalidate, onError: setError });
  return <><PageHeading eyebrow="Project access" title="Project Assignments" description="Review reseller project requests, assign projects, or revoke access. Only Super Admin can change assignments." />
    {error && <ErrorText error={error} />}
    <Panel className="mb-5"><h2 className="mb-4 font-semibold text-white">Assign projects</h2><form className="grid gap-4 md:grid-cols-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const projectIds = f.getAll("projectIds"); const resellerIds = f.getAll("resellerIds"); assign.mutate({ projectIds, resellerIds }); }}>
      <Field label="Active projects (select one or more)"><select multiple name="projectIds" required className={`${inputClass} h-36`}>{(projects.data?.items || []).filter((p) => p.isActive && p.product?.isActive !== false).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>{projects.data && !(projects.data.items || []).some((p) => p.isActive && p.product?.isActive !== false) && <span className="mt-1 block text-xs text-amber-300">No active projects found. Create or activate a project first.</span>}<span className="mt-1 block text-xs text-slate-500">Only active projects with active products can be assigned and displayed in the reseller portal.</span></Field>
      <Field label="Approved resellers (select one or more)"><select multiple name="resellerIds" required className={`${inputClass} h-36`}>{(resellers.data?.items || []).map((r) => <option key={r.id} value={r.id}>{r.user.name} · {r.user.email}</option>)}</select></Field>
      <div className="flex flex-col justify-end gap-3"><p className="text-xs text-slate-500">Hold Ctrl (Windows) or Command (Mac) to select multiple entries.</p><button className={buttonClass} disabled={assign.isPending || client.getQueryData(["currentUser"])?.role !== "SUPER_ADMIN"}>{assign.isPending ? "Assigning..." : "Assign selected"}</button></div>
    </form></Panel>
    <Panel>{rows.isPending ? <Loading /> : rows.isError ? <ErrorText error={rows.error} /> : <><Table columns={["Reseller", "Project", "Project status", "Requested / assigned", "Access status", "Actions"]} rows={rows.data?.items || []} renderRow={(a) => {
      const pending = !a.isEnabled && !a.revokedAt;
      return <tr key={a.id ?? `${a.resellerId}-${a.projectId}`}><Cell><p className="font-medium text-white">{a.reseller.user.name}</p><p className="text-xs text-slate-500">{a.reseller.user.email}</p></Cell><Cell>{a.project.name}</Cell><Cell><Badge tone={a.project.isActive && a.project.product?.isActive !== false ? "green" : "red"}>{a.project.isActive && a.project.product?.isActive !== false ? "ACTIVE" : "INACTIVE"}</Badge></Cell><Cell>{new Date(a.assignedAt).toLocaleDateString()}</Cell><Cell><Badge tone={a.isEnabled ? "green" : pending ? "amber" : "red"}>{a.isEnabled ? "ASSIGNED" : pending ? "REQUESTED" : "REVOKED"}</Badge></Cell><Cell><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} disabled={client.getQueryData(["currentUser"])?.role !== "SUPER_ADMIN" || update.isPending} onClick={() => update.mutate({ id: a.id, isEnabled: !a.isEnabled })}>{a.isEnabled ? "Disable" : pending ? "Approve" : "Reassign"}</button>{!a.isEnabled && <button className={dangerButtonClass} disabled={client.getQueryData(["currentUser"])?.role !== "SUPER_ADMIN" || remove.isPending} onClick={() => remove.mutate(a.id)}>{pending ? "Reject" : "Revoke"}</button>}</div></Cell></tr>;
    }} empty="No project requests or assignments found." /><Pager page={page} totalPages={rows.data?.meta?.totalPages || 1} onChange={setPage} /></>}</Panel>
  </>;
}
