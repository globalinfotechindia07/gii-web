"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { apiGet, apiPatch, apiPost, apiPut } from "../../../services";
import { Badge, Cell, ErrorText, Loading, Notice, PageHeading, Pager, Panel, Table, buttonClass, inputClass, secondaryButtonClass } from "./ui";

const formatINR = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(Number(value ?? 0));

export default function AdminOperations({ module }) {
  if (module === "admins") return <AdminManagement />;
  if (module === "settings") return <SettingsPage />;
  if (module === "notifications") return <NotificationsPage />;
  if (module === "activity-logs") return <LogsPage />;
  if (module === "sales") return <SalesPage />;
  if (module === "reports") return <ReportsPage />;
  return <Notice>Module not found.</Notice>;
}

function AdminManagement() {
  const client = useQueryClient();
  const canManage = client.getQueryData(["currentUser"])?.role === "SUPER_ADMIN";
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({ id: null, name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);
  const query = useQuery({ queryKey: ["admins", page, q, status], queryFn: () => apiGet("/admins", { page, limit: 20, q: q || undefined, isActive: status || undefined }), enabled: canManage });
  const save = useMutation({
    mutationFn: () => form.id
      ? apiPatch(`/admins/${form.id}`, { name: form.name, email: form.email, ...(form.password ? { password: form.password } : {}) })
      : apiPost("/admins", { name: form.name, email: form.email, password: form.password }),
    onSuccess: () => { setForm({ id: null, name: "", email: "", password: "" }); setFormError(null); client.invalidateQueries({ queryKey: ["admins"] }); },
    onError: setFormError,
  });
  const changeStatus = useMutation({ mutationFn: ({ id, isActive }) => apiPatch(`/admins/${id}`, { isActive }), onSuccess: () => client.invalidateQueries({ queryKey: ["admins"] }) });
  const resetForm = () => { setForm({ id: null, name: "", email: "", password: "" }); setFormError(null); };

  if (!canManage) return <><PageHeading eyebrow="Access control" title="Admin Management" /><Notice tone="info">Only Super Admin can manage admin accounts.</Notice></>;

  return <>
    <PageHeading eyebrow="Access control" title="Admin Management" description="Create and manage staff admin accounts. Only Super Admin can change admin accounts." />
    <Panel className="mb-5">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">{form.id ? "Edit admin account" : "Create admin account"}</h2>
      <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-4" onSubmit={(event) => { event.preventDefault(); setFormError(null); save.mutate(); }}>
        <input className={inputClass} aria-label="Admin name" placeholder="Full name" required minLength={2} maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <input className={inputClass} type="email" aria-label="Admin email" placeholder="Email address" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <div className="relative">
          <input className={`${inputClass} pr-10`} type={showPassword ? "text" : "password"} aria-label="Admin password" placeholder={form.id ? "New password (optional)" : "Password (min. 8 characters)"} minLength={form.id && !form.password ? undefined : 8} required={!form.id} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <div className="flex gap-2"><button className={buttonClass} disabled={save.isPending}>{save.isPending ? "Saving..." : form.id ? "Save changes" : "Create admin"}</button>{form.id && <button type="button" className={secondaryButtonClass} onClick={resetForm}>Cancel</button>}</div>
      </form>
      {formError && <div className="mt-4"><ErrorText error={formError} /></div>}
      <p className="mt-4 text-xs text-slate-500">Passwords must be at least 8 characters. Admins cannot access reseller lead or customer records; those endpoints are blocked by the backend.</p>
    </Panel>
    <Panel>
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]"><input className={inputClass} placeholder="Search admin name or email" value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} /><select className={inputClass} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All account statuses</option><option value="true">Active</option><option value="false">Inactive</option></select></div>
      <ErrorText error={query.error} />{changeStatus.isError && <ErrorText error={changeStatus.error} />}
      {query.isPending ? <Loading /> : query.isError ? null : <>
        <Table columns={["Admin", "Status", "Created", "Actions"]} rows={query.data?.items || []} renderRow={(admin) => <tr key={admin.id}>
          <Cell><p className="font-medium text-slate-900">{admin.name}</p><p className="text-xs text-slate-500">{admin.email}</p></Cell>
          <Cell><Badge tone={admin.isActive ? "green" : "red"}>{admin.isActive ? "ACTIVE" : "INACTIVE"}</Badge></Cell>
          <Cell>{new Date(admin.createdAt).toLocaleDateString()}</Cell>
          <Cell><div className="flex flex-wrap gap-2"><button className={secondaryButtonClass} onClick={() => { setForm({ id: admin.id, name: admin.name, email: admin.email, password: "" }); setFormError(null); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><button className={admin.isActive ? "rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50" : secondaryButtonClass} disabled={changeStatus.isPending} onClick={() => changeStatus.mutate({ id: admin.id, isActive: !admin.isActive })}>{changeStatus.isPending ? "Saving..." : admin.isActive ? "Deactivate" : "Activate"}</button></div></Cell>
        </tr>} empty="No admin accounts found." />
        <Pager page={page} totalPages={query.data?.meta?.totalPages || 1} onChange={setPage} />
      </>}
      <Notice tone="info"><span className="font-semibold">Per-module permissions are not yet available.</span> The current backend has no permission model, so admin role access cannot be limited by module. Account creation and activation controls above are enforced by Super Admin protected API routes.</Notice>
    </Panel>
  </>;
}
function SettingsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["adminSettings"], queryFn: () => apiGet("/settings") });
  const canManage = client.getQueryData(["currentUser"])?.role === "SUPER_ADMIN";
  const [settingsOverride, setSettingsOverride] = useState(null);
  const [message, setMessage] = useState("");
  const settings = settingsOverride ?? query.data?.settings ?? {};
  const mutation = useMutation({ mutationFn: () => apiPut("/settings", settings), onSuccess: (data) => { setSettingsOverride(data.settings); setMessage("Settings saved."); client.invalidateQueries({ queryKey: ["adminSettings"] }); }, onError: () => setMessage("Settings could not be saved. Only Super Admin can update settings.") });
  const set = (key, value) => setSettingsOverride((s) => ({ ...(s ?? query.data?.settings ?? {}), [key]: value }));
  return <>
    <PageHeading eyebrow="Configuration" title="Settings" description="These options are saved by the backend. Changes require Super Admin access." />
    {query.isPending ? <Loading /> : query.isError ? <ErrorText error={query.error} /> : <Panel className="w-full lg:max-w-4xl xl:max-w-5xl 2xl:max-w-6xl">
      <div className="space-y-5 sm:space-y-6">
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <label className="flex items-start justify-between gap-3 text-sm font-medium text-slate-700 sm:items-center sm:gap-4">Notify staff when a reseller adds a lead
            <input type="checkbox" checked={settings.notify_admin_new_lead === "true"} disabled={!canManage} onChange={(e) => set("notify_admin_new_lead", e.target.checked ? "true" : "false")} className="h-5 w-5 shrink-0 accent-blue-600 sm:h-4 sm:w-4" />
          </label>
        </div>
        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          <label className="block text-sm font-medium text-slate-700">Commission type<select value={settings.commission_type || "NONE"} disabled={!canManage} onChange={(e) => set("commission_type", e.target.value)} className={inputClass}><option value="NONE">No commission</option><option value="PERCENT">Percentage</option><option value="FIXED">Fixed amount</option></select></label>
          <label className="block text-sm font-medium text-slate-700">Commission value<input type="number" min="0" step="0.01" value={settings.commission_value ?? "0"} disabled={!canManage} onChange={(e) => set("commission_value", e.target.value)} className={inputClass} /></label>
        </div>
        {message && <p role="status" className="text-sm font-medium text-emerald-700">{message}</p>}
        {canManage && <button onClick={() => mutation.mutate()} disabled={mutation.isPending} className={`${buttonClass} w-full sm:w-auto`}>{mutation.isPending ? "Saving..." : "Save settings"}</button>}
      </div>
    </Panel>}
  </>;
}

function NotificationsPage() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["portalNotifications"], queryFn: () => apiGet("/notifications", { page: 1, limit: 100 }) });
  const mutation = useMutation({ mutationFn: (id) => id ? apiPatch(`/notifications/${id}/read`, {}) : apiPatch("/notifications/read-all", {}), onSuccess: () => client.invalidateQueries({ queryKey: ["portalNotifications"] }) });
  const items = query.data?.items || [];
  return <><PageHeading eyebrow="Inbox" title="Notifications" description={`${query.data?.unread || 0} unread notifications.`} action={<button className={secondaryButtonClass} disabled={!query.data?.unread || mutation.isPending} onClick={() => mutation.mutate(null)}>Mark all read</button>} />
    <ErrorText error={query.error} />{query.isPending ? <Loading /> : <div className="space-y-3">{items.map((n) => <Panel key={n.id} className={`flex flex-wrap items-start justify-between gap-4 ${!n.isRead ? "border-blue-300 bg-blue-50/30" : ""}`}><div><div className="flex items-center gap-2"><h2 className="text-base font-semibold text-slate-900">{n.title}</h2>{!n.isRead && <Badge tone="amber">New</Badge>}</div><p className="mt-1 text-sm text-slate-600">{n.message}</p><p className="mt-2 text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</p></div>{!n.isRead && <button className={secondaryButtonClass} onClick={() => mutation.mutate(n.id)}>Mark read</button>}</Panel>)}{!items.length && <Panel>No notifications yet.</Panel>}</div>}
  </>;
}

function LogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const query = useQuery({ queryKey: ["activityLogs", page, action], queryFn: () => apiGet("/logs", { page, limit: 25, action: action || undefined }) });
  const items = query.data?.items || [];
  return <><PageHeading eyebrow="Audit trail" title="Activity Logs" description="Recent administrative and account activity. Lead/customer records are not shown here." />
    <Panel><div className="mb-4 flex flex-wrap gap-3"><input value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} placeholder="Filter by action" className={`${inputClass} max-w-sm`} /></div>
      {query.isPending ? <Loading /> : query.isError ? <ErrorText error={query.error} /> : <><Table columns={["When", "Action", "User", "Role", "Entity"]} rows={items} renderRow={(row) => <tr key={row.id}><Cell>{new Date(row.createdAt).toLocaleString()}</Cell><Cell>{row.action}</Cell><Cell>{row.userName || `User ${row.userId || "—"}`}</Cell><Cell>{row.role || "—"}</Cell><Cell>{row.entity ? `${row.entity}${row.entityId ? ` #${row.entityId}` : ""}` : "—"}</Cell></tr>} />
      <Pager page={page} totalPages={query.data?.meta?.totalPages || 1} onChange={setPage} /></>}
    </Panel>
  </>;
}

function SalesPage() {
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const query = useQuery({ queryKey: ["staffSales", page, status], queryFn: () => apiGet("/sales", { page, limit: 20, status: status || undefined }) });
  const mutation = useMutation({ mutationFn: ({ id, status }) => apiPatch(`/sales/commissions/${id}`, { status }), onSuccess: () => client.invalidateQueries({ queryKey: ["staffSales"] }) });
  const canManage = client.getQueryData(["currentUser"])?.role === "SUPER_ADMIN";
  const rows = query.data?.items || [];
  return <><PageHeading eyebrow="Business operations" title="Sales Management" description="Business-level sale records only. Customer and lead information is excluded by the backend." />
    <ErrorText error={query.error} />{mutation.isError && <ErrorText error={mutation.error} />}
    <Panel className="mb-4"><select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}><option value="">All sale statuses</option><option>CONFIRMED</option><option>REVERSED</option></select></Panel>
    {query.isPending ? <Loading /> : <Panel><Table columns={["Sale", "Reseller", "Project", "Sale date", "Amount", "Commission", "Action"]} rows={rows} renderRow={(sale) => <tr key={sale.id}><Cell>#{sale.id}</Cell><Cell><p className="font-medium text-slate-900">{sale.reseller?.user?.name || sale.reseller?.companyName || `Reseller ${sale.resellerId}`}</p><p className="text-xs text-slate-500">{sale.reseller?.companyName || ""}</p></Cell><Cell>{sale.project?.name || sale.product?.name || "—"}</Cell><Cell>{new Date(sale.saleDate).toLocaleDateString()}</Cell><Cell>{formatINR(sale.amount)}</Cell><Cell>{sale.commission ? `${formatINR(sale.commission.amount)} · ${sale.commission.status}` : "—"}</Cell><Cell>{sale.commission && canManage && <select disabled={mutation.isPending} defaultValue={sale.commission.status} onChange={(e) => mutation.mutate({ id: sale.commission.id, status: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"><option>PENDING</option><option>APPROVED</option><option>PAID</option></select>}</Cell></tr>} empty="No sales found." /><Pager page={page} totalPages={query.data?.meta?.totalPages || 1} onChange={setPage} /></Panel>}
  </>;
}
function ReportsPage() {
  const summary = useQuery({ queryKey: ["reportSummary"], queryFn: () => apiGet("/reports/summary") });
  const performance = useQuery({ queryKey: ["resellerPerformance"], queryFn: () => apiGet("/reports/reseller-performance", { page: 1, limit: 100 }) });
  const salesProducts = useQuery({ queryKey: ["salesByProduct"], queryFn: () => apiGet("/reports/sales-by-product") });
  const cards = [
    ["Resellers", Object.values(summary.data?.resellersByStatus || {}).reduce((a, v) => a + v, 0)],
    ["Total Leads", summary.data?.totalLeads ?? "—"],
    ["Conversions", `${summary.data?.convertedLeads ?? 0} (${summary.data?.conversionRate ?? 0}%)`],
    ["Confirmed Sales", summary.data?.salesCount ?? "—"],
    ["Sales Amount", formatINR(summary.data?.salesAmount)],
  ];
  return <><PageHeading eyebrow="Business reporting" title="Reports & Analytics" description="Aggregated business reports. No lead/customer records are included." />
    {summary.isError && <ErrorText error={summary.error} />}{summary.isPending ? <Loading /> : <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([label, value]) => <Panel key={label}><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></Panel>)}</div>}
    <div className="grid gap-5 xl:grid-cols-2"><Panel><h2 className="mb-4 font-semibold text-slate-900">Reseller performance (aggregates)</h2>{performance.isPending ? <Loading /> : performance.isError ? <ErrorText error={performance.error} /> : <Table columns={["Reseller", "Leads", "Conversions", "Sales"]} rows={performance.data?.items || []} renderRow={(r) => <tr key={r.resellerId}><Cell>{r.name}</Cell><Cell>{r.totalLeads}</Cell><Cell>{r.convertedLeads} ({r.conversionRate}%)</Cell><Cell>{formatINR(r.salesAmount)}</Cell></tr>} />}</Panel>
      <Panel><h2 className="mb-4 font-semibold text-slate-900">Sales by product</h2>{salesProducts.isPending ? <Loading /> : salesProducts.isError ? <ErrorText error={salesProducts.error} /> : <Table columns={["Product", "Sales", "Amount"]} rows={salesProducts.data?.items || []} renderRow={(r) => <tr key={r.productId || r.product}><Cell>{r.product}</Cell><Cell>{r.salesCount}</Cell><Cell>{formatINR(r.salesAmount)}</Cell></tr>} />}</Panel></div>
  </>;
}









