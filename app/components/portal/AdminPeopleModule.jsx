"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch } from "../../../services";
import { Badge, Cell, ErrorText, Loading, PageHeading, Pager, Panel, Table, buttonClass, dangerButtonClass, inputClass, secondaryButtonClass } from "./ui";

export default function AdminPeopleModule({ module }) {
  const applications = module === "applications";
  const client = useQueryClient();
  const role = client.getQueryData(["currentUser"])?.role;
  const settings = useQuery({ queryKey: ["adminSettings"], queryFn: () => apiGet("/settings"), enabled: role !== "SUPER_ADMIN" });
  const canApprove = role === "SUPER_ADMIN" || settings.data?.settings?.admin_can_approve === "true";
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);
  const query = useQuery({
    queryKey: ["staffResellers", applications, page, q, status],
    queryFn: () => apiGet("/resellers", { page, limit: 20, view: applications ? "new" : undefined, approvalStatus: status || undefined, q: q || undefined }),
  });
  const action = useMutation({
    mutationFn: ({ id, name, payload }) => apiPatch(`/resellers/${id}/${name}`, payload),
    onSuccess: () => { setError(null); setRejecting(null); setReason(""); client.invalidateQueries({ queryKey: ["staffResellers"] }); },
    onError: (err) => setError(err),
  });
  const rows = query.data?.items || [];
  const act = (id, name, payload) => { setError(null); action.mutate({ id, name, payload }); };
  return <>
    <PageHeading eyebrow="Reseller operations" title={applications ? "Reseller Applications" : "Resellers"} description={applications ? "Review verified reseller applications and update account status." : "Search accounts and manage reseller access status. Customer and lead data is not available here."} />
    <Panel><div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]"><input className={inputClass} placeholder="Search reseller name, company, email or phone" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /><select className={inputClass} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option>PENDING</option><option>APPROVED</option><option>REJECTED</option><option>SUSPENDED</option></select></div>
      <ErrorText error={query.error} />{error && <ErrorText error={error} />}
      {query.isPending ? <Loading /> : <><Table columns={["Reseller", "Contact", "Business", "Verification", "Approval", "Stats", "Actions"]} rows={rows} renderRow={(r) => <tr key={r.id}>
        <Cell><p className="font-medium text-white">{r.user.name}</p><p className="text-xs text-slate-500">{r.companyName || "Individual"}</p></Cell>
        <Cell><p>{r.user.email}</p><p className="text-xs text-slate-500">{r.mobile}</p></Cell>
        <Cell>{r.businessType}<p className="text-xs text-slate-500">{r.city}, {r.state}</p></Cell>
        <Cell><Badge tone={r.emailStatus === "VERIFIED" ? "green" : "amber"}>{r.emailStatus}</Badge></Cell>
        <Cell><Badge tone={r.approvalStatus === "APPROVED" ? "green" : r.approvalStatus === "PENDING" ? "amber" : "red"}>{r.approvalStatus}</Badge></Cell>
        <Cell>{r._count?.access || 0} projects</Cell>
        <Cell><div className="flex flex-wrap gap-2">
          {r.approvalStatus === "PENDING" && <><button className={buttonClass} disabled={!canApprove || action.isPending || r.emailStatus !== "VERIFIED"} onClick={() => act(r.id, "approve")}>Approve</button>{canApprove && <button className={dangerButtonClass} onClick={() => { setRejecting(r.id); setReason(""); }}>Reject</button>}</>}
          {r.approvalStatus === "APPROVED" && role === "SUPER_ADMIN" && <button className={dangerButtonClass} onClick={() => { setRejecting(r.id); setReason(""); }}>Suspend</button>}
          {r.approvalStatus === "SUSPENDED" && role === "SUPER_ADMIN" && <button className={secondaryButtonClass} disabled={action.isPending} onClick={() => act(r.id, "reactivate")}>Reactivate</button>}
          {!['PENDING', 'APPROVED', 'SUSPENDED'].includes(r.approvalStatus) && <span className="text-xs text-slate-500">No actions</span>}
          {rejecting === r.id && <form className="mt-2 flex min-w-56 gap-2" onSubmit={(e) => { e.preventDefault(); act(r.id, r.approvalStatus === "APPROVED" ? "suspend" : "reject", { reason }); }}><input className={inputClass} placeholder="Reason (required)" minLength={3} required value={reason} onChange={(e) => setReason(e.target.value)} /><button className={dangerButtonClass} disabled={action.isPending}>Save</button><button type="button" className={secondaryButtonClass} onClick={() => setRejecting(null)}>Cancel</button></form>}
        </div></Cell>
      </tr>} empty={applications ? "No verified applications are waiting for approval." : "No resellers found."} /><Pager page={page} totalPages={query.data?.meta?.totalPages || 1} onChange={setPage} /></>}
      <p className="mt-4 text-xs text-slate-500">Reseller totals shown are counts only. This area never displays leads or customer records.</p>
    </Panel>
  </>;
}






