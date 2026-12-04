"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from "../../../services";
import {
  Badge,
  Cell,
  ErrorText,
  Field,
  Loading,
  PageHeading,
  Pager,
  Panel,
  Table,
  buttonClass,
  dangerButtonClass,
  inputClass,
  secondaryButtonClass,
} from "./ui";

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

  const projects = useQuery({
    queryKey: ["myProjectsForLeads"],
    queryFn: () => apiGet("/reseller/projects", { page: 1, limit: 100 }),
  });

  const leads = useQuery({
    queryKey: ["myLeads", page, q, status],
    queryFn: () =>
      apiGet("/reseller/leads", {
        page: followUpsOnly ? 1 : page,
        limit: followUpsOnly ? 100 : 20,
        q: q || undefined,
        status: status || undefined,
      }),
  });

  const detail = useQuery({
    queryKey: ["myLeadDetail", selectedLead],
    queryFn: () => apiGet(`/reseller/leads/${selectedLead}`),
    enabled: !!selectedLead,
  });

  const invalidate = () => {
    client.invalidateQueries({ queryKey: ["myLeads"] });
    client.invalidateQueries({ queryKey: ["myLeadDetail"] });
    client.invalidateQueries({ queryKey: ["resellerDashboard"] });
  };

  const save = useMutation({
    mutationFn: ({ mode, id, body }) =>
      mode === "create"
        ? apiPost("/reseller/leads", body)
        : mode === "edit"
          ? apiPut(`/reseller/leads/${id}`, body)
          : mode === "activity"
            ? apiPost(`/reseller/leads/${id}/activities`, body)
            : apiPatch(`/reseller/leads/${id}/status`, body),
    onSuccess: () => {
      setForm(null);
      setError(null);
      invalidate();
    },
    onError: setError,
  });

  const remove = useMutation({
    mutationFn: (id) => apiDelete(`/reseller/leads/${id}`),
    onSuccess: invalidate,
    onError: setError,
  });

  const allRows = leads.data?.items || [];
  const rows = followUpsOnly
    ? [...allRows]
        .filter((lead) => lead.followUpDate || lead.status === "FOLLOW_UP")
        .sort((a, b) => new Date(a.followUpDate || 0) - new Date(b.followUpDate || 0))
    : allRows;

  const openForm = (mode, lead = null) => setForm({ mode, lead });
  const pageTitle = followUpsOnly ? "Follow-ups" : "My Leads";

  return (
    <div className="w-full min-w-0 max-w-none">
      <PageHeading
        eyebrow="Private reseller workspace"
        title={pageTitle}
        description={
          followUpsOnly
            ? "Scheduled reminders attached to your own leads."
            : "Add and manage your customer leads. Only your account can read these records."
        }
        action={
          !followUpsOnly && (
            <button className={`${buttonClass} w-full sm:w-auto`} onClick={() => openForm("create")}>
              Add lead
            </button>
          )
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorText error={error} />
        </div>
      )}

      {form && (
        <LeadForm
          state={form}
          projects={projects.data?.items || []}
          pending={save.isPending}
          onCancel={() => setForm(null)}
          onSave={(body) => save.mutate({ mode: form.mode, id: form.lead?.id, body })}
        />
      )}

      {!followUpsOnly && (
        <div className="mb-4 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
          <input
            className={`${inputClass} w-full sm:max-w-md lg:max-w-lg`}
            placeholder="Search your leads"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <select
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white sm:w-52"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}

      {leads.isPending ? (
        <Loading />
      ) : leads.isError ? (
        <ErrorText error={leads.error} />
      ) : (
        <Panel className="w-full min-w-0 max-w-none">
          <div className="w-full overflow-x-auto">
            <Table
              columns={["Customer", "Company", "Contact", "Project", "Status", "Follow-up", "Actions"]}
              rows={rows}
              renderRow={(lead) => (
                <tr key={lead.id} className="align-top">
                  <Cell>
                    <button
                      type="button"
                      className="text-left font-semibold text-blue-300 hover:underline"
                      onClick={() => setSelectedLead(lead.id)}
                    >
                      {lead.customerName}
                    </button>
                    <p className="text-xs text-slate-500">
                      Added {new Date(lead.createdAt).toLocaleDateString()}
                    </p>
                  </Cell>
                  <Cell>{lead.companyName || "—"}</Cell>
                  <Cell>
                    <p className="break-all sm:break-normal">{lead.email || "—"}</p>
                    <p className="text-xs text-slate-500">{lead.mobile || ""}</p>
                  </Cell>
                  <Cell>{lead.project?.name || lead.product?.name || "—"}</Cell>
                  <Cell>
                    <Badge
                      tone={
                        lead.status === "CONVERTED"
                          ? "green"
                          : lead.status === "LOST"
                            ? "red"
                            : lead.status === "FOLLOW_UP"
                              ? "amber"
                              : "default"
                      }
                    >
                      {lead.status}
                    </Badge>
                  </Cell>
                  <Cell>
                    {lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "—"}
                  </Cell>
                  <Cell>
                    <div className="flex min-w-[220px] flex-wrap gap-1.5 sm:min-w-0 sm:gap-2">
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() => openForm("edit", lead)}
                        disabled={lead.status === "CONVERTED"}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() => openForm("activity", lead)}
                      >
                        Add follow-up
                      </button>
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() => openForm("status", lead)}
                        disabled={lead.status === "CONVERTED"}
                      >
                        Update status
                      </button>
                      <button
                        type="button"
                        className={buttonClass}
                        onClick={() => openForm("convert", lead)}
                        disabled={lead.status === "CONVERTED"}
                      >
                        Record sale
                      </button>
                      <button
                        type="button"
                        className={dangerButtonClass}
                        onClick={() => remove.mutate(lead.id)}
                        disabled={lead.status === "CONVERTED" || remove.isPending}
                      >
                        Delete
                      </button>
                    </div>
                  </Cell>
                </tr>
              )}
              empty={
                followUpsOnly
                  ? "No scheduled follow-ups found."
                  : "You have not added any leads."
              }
            />
          </div>

          {!followUpsOnly && (
            <Pager page={page} totalPages={leads.data?.meta?.totalPages || 1} onChange={setPage} />
          )}

          {followUpsOnly && (leads.data?.meta?.total || 0) > 100 && (
            <p className="mt-3 text-xs text-amber-300">
              Showing the first 100 records. Backend follow-up date filtering is not available.
            </p>
          )}
        </Panel>
      )}

      {selectedLead && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-2 sm:items-center sm:p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedLead(null);
          }}
        >
          <Panel className="max-h-[88vh] w-full max-w-2xl overflow-y-auto sm:max-h-[85vh]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-white sm:text-xl">Lead activity</h2>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => setSelectedLead(null)}
              >
                Close
              </button>
            </div>
            {detail.isPending ? (
              <Loading />
            ) : detail.isError ? (
              <ErrorText error={detail.error} />
            ) : (
              <>
                <p className="break-words font-medium text-white">
                  {detail.data.item.customerName}
                </p>
                <p className="mt-1 break-all text-sm text-slate-400">
                  {detail.data.item.email} · {detail.data.item.mobile}
                </p>
                <div className="mt-4 space-y-3">
                  {(detail.data.item.activities || []).map((activity) => (
                    <div key={activity.id} className="rounded-lg bg-slate-950 p-3">
                      <p className="break-words text-sm text-slate-200">
                        {activity.note ||
                          `${activity.fromStatus || "Created"} → ${activity.toStatus || "Activity"}`}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(activity.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}

function LeadForm({ state, projects, pending, onCancel, onSave }) {
  const { mode, lead } = state;
  const title = {
    create: "Add a lead",
    edit: "Edit lead",
    activity: "Schedule a follow-up",
    status: "Update lead status",
    convert: "Record a sale",
  }[mode];

  const projectList = projects.map((p) => ({ id: p.id, name: p.name, productId: p.product?.id }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const value = (name) => f.get(name) || undefined;
    const followUpDate = value("followUpDate");
    if (mode === "activity") return onSave({ note: value("note"), followUpDate });
    if (mode === "status")
      return onSave({
        status: value("status"),
        note: value("note"),
        lostReason: value("lostReason"),
        followUpDate,
      });
    if (mode === "convert")
      return onSave({
        status: "CONVERTED",
        sale: {
          saleDate: value("saleDate"),
          amount: value("amount"),
          notes: value("notes"),
          projectId: lead.projectId || value("projectId"),
          productId: lead.productId || value("productId"),
        },
      });
    const projectId = value("projectId");
    const project = projectList.find((p) => String(p.id) === String(projectId));
    return onSave({
      customerName: value("customerName"),
      companyName: value("companyName"),
      email: value("email"),
      mobile: value("mobile"),
      projectId,
      productId: project?.productId || lead?.productId,
      source: value("source") || "OTHER",
      description: value("description"),
      followUpDate,
      ...(mode === "create" ? { status: "NEW" } : {}),
    });
  };

  return (
    <div className="mb-5 w-full rounded-xl border border-blue-500/20 bg-slate-900 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold text-white">{title}</h2>
        <button type="button" onClick={onCancel} className={secondaryButtonClass}>
          Close
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {(mode === "create" || mode === "edit") && (
          <>
            <Field label="Customer name">
              <input
                name="customerName"
                required
                minLength={2}
                defaultValue={lead?.customerName || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Company name">
              <input
                name="companyName"
                defaultValue={lead?.companyName || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Email">
              <input
                name="email"
                type="email"
                defaultValue={lead?.email || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Mobile">
              <input
                name="mobile"
                type="tel"
                defaultValue={lead?.mobile || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Assigned project">
              <select
                name="projectId"
                defaultValue={lead?.projectId || ""}
                className={`${inputClass} w-full`}
              >
                <option value="">No project</option>
                {projectList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Source">
              <select
                name="source"
                defaultValue={lead?.source || "OTHER"}
                className={`${inputClass} w-full`}
              >
                {SOURCES.map((source) => (
                  <option key={source}>{source}</option>
                ))}
              </select>
            </Field>
            <Field label="Follow-up date">
              <input
                name="followUpDate"
                type="date"
                defaultValue={lead?.followUpDate?.slice(0, 10) || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Description" className="md:col-span-2 lg:col-span-2">
              <input
                name="description"
                defaultValue={lead?.description || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <p className="text-xs text-slate-500 md:col-span-2 lg:col-span-3">
              Enter at least one contact method: email or mobile. Any selected project must already be assigned to you.
            </p>
          </>
        )}

        {mode === "activity" && (
          <>
            <Field label="Follow-up note" className="md:col-span-2 lg:col-span-3">
              <textarea
                name="note"
                required
                minLength={1}
                rows={3}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Next follow-up date">
              <input name="followUpDate" type="date" className={`${inputClass} w-full`} />
            </Field>
          </>
        )}

        {mode === "status" && (
          <>
            <Field label="New status">
              <select name="status" defaultValue="FOLLOW_UP" className={`${inputClass} w-full`}>
                {STATUSES.filter((s) => s !== "CONVERTED").map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Follow-up date">
              <input
                name="followUpDate"
                type="date"
                defaultValue={lead?.followUpDate?.slice(0, 10) || ""}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Note">
              <input name="note" className={`${inputClass} w-full`} />
            </Field>
            <Field label="Lost reason (required for LOST)">
              <input name="lostReason" className={`${inputClass} w-full`} />
            </Field>
          </>
        )}

        {mode === "convert" && (
          <>
            <Field label="Sale date">
              <input
                name="saleDate"
                type="date"
                required
                defaultValue={new Date().toISOString().slice(0, 10)}
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Sale amount">
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                className={`${inputClass} w-full`}
              />
            </Field>
            <Field label="Project sold">
              <select
                name="projectId"
                required
                defaultValue={lead?.projectId || ""}
                className={`${inputClass} w-full`}
              >
                <option value="">Select an assigned project</option>
                {projectList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Notes" className="md:col-span-2 lg:col-span-3">
              <input name="notes" className={`${inputClass} w-full`} />
            </Field>
            <p className="text-xs text-slate-500 md:col-span-2 lg:col-span-3">
              Recording a sale converts this lead. The backend creates the sale and commission using your private lead.
            </p>
          </>
        )}

        <div className="flex flex-col gap-2 sm:flex-row md:col-span-2 lg:col-span-3">
          <button type="submit" className={`${buttonClass} w-full sm:w-auto`} disabled={pending}>
            {pending ? "Saving..." : mode === "convert" ? "Record sale" : "Save"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`${secondaryButtonClass} w-full sm:w-auto`}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}