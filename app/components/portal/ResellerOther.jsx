"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch, updateResellerProfile, getResellerProfile } from "../../../services";
import { Badge, Cell, ErrorText, Field, Loading, PageHeading, Panel, Table, buttonClass, inputClass, secondaryButtonClass } from "./ui";

const formatINR = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(Number(value ?? 0));

export default function ResellerOther({ module }) {
  if (module === "sales") return <MySales />;
  if (module === "notifications") return <MyNotifications />;
  return <Profile />;
}

function MySales() {
  const query = useQuery({ queryKey: ["mySales"], queryFn: () => apiGet("/reseller/sales", { page: 1, limit: 100 }) });
  const rows = query.data?.items || [];
  return <><PageHeading eyebrow="My business" title="My Sales" description="Sales recorded from your own lead conversions. This endpoint is scoped to your reseller account." /><ErrorText error={query.error} />
    {query.isPending ? <Loading /> : <Panel><div className="mb-4 flex justify-between text-sm"><span className="text-slate-400">Confirmed sales total</span><strong className="text-white">{formatINR(query.data?.totalAmount)}</strong></div><Table columns={["Sale date", "Customer", "Product / project", "Amount", "Status", "Commission"]} rows={rows} renderRow={(sale) => <tr key={sale.id}><Cell>{new Date(sale.saleDate).toLocaleDateString()}</Cell><Cell><p className="font-medium text-white">{sale.customerName}</p><p className="text-xs text-slate-500">{sale.customerEmail || sale.customerMobile || ""}</p></Cell><Cell>{sale.project?.name || sale.product?.name || "—"}</Cell><Cell>{formatINR(sale.amount)}</Cell><Cell><Badge tone={sale.status === "CONFIRMED" ? "green" : "red"}>{sale.status}</Badge></Cell><Cell>{sale.commission ? `${formatINR(sale.commission.amount)} · ${sale.commission.status}` : "Not configured"}</Cell></tr>} empty="No sales yet. Record a sale by converting one of your leads." /></Panel>}
  </>;
}

function MyNotifications() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["myNotifications"], queryFn: () => apiGet("/notifications", { page: 1, limit: 100 }) });
  const mutation = useMutation({ mutationFn: (id) => id ? apiPatch(`/notifications/${id}/read`, {}) : apiPatch("/notifications/read-all", {}), onSuccess: () => client.invalidateQueries({ queryKey: ["myNotifications"] }) });
  const items = query.data?.items || [];
  return <><PageHeading eyebrow="Your account" title="Notifications" description={`${query.data?.unread || 0} unread for this account.`} action={<button className={secondaryButtonClass} disabled={!query.data?.unread || mutation.isPending} onClick={() => mutation.mutate(null)}>Mark all read</button>} /><ErrorText error={query.error} />{query.isPending ? <Loading /> : <div className="space-y-3">{items.map((item) => <Panel key={item.id} className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><h2 className="font-semibold text-white">{item.title}</h2>{!item.isRead && <Badge tone="amber">Unread</Badge>}</div><p className="mt-2 text-sm text-slate-400">{item.message}</p><p className="mt-2 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p></div>{!item.isRead && <button className={secondaryButtonClass} onClick={() => mutation.mutate(item.id)}>Mark read</button>}</Panel>)}{!items.length && <Panel>No notifications yet.</Panel>}</div>}</>;
}

function Profile() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["myProfile"], queryFn: getResellerProfile });
  const [message, setMessage] = useState("");
  const mutation = useMutation({
    mutationFn: updateResellerProfile,
    onSuccess: () => {
      setMessage("Profile updated.");
      client.invalidateQueries({ queryKey: ["myProfile"] });
      client.invalidateQueries({ queryKey: ["currentUser"] });
    },
    onError: (err) =>
      setMessage(err.response?.data?.message || "Profile could not be saved."),
  });
  const profile = query.data;

  return (
    <div className="w-full min-w-0 max-w-none">
      <PageHeading
        eyebrow="Your account"
        title="Profile"
        description="Update your reseller contact and business details."
      />
      <ErrorText error={query.error} />
      {query.isPending ? (
        <Loading />
      ) : (
        profile && (
          <Panel className="w-full min-w-0 max-w-none p-4 sm:p-6">
            <form
              className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                mutation.mutate(Object.fromEntries(f.entries()));
              }}
            >
              <Field label="Full name">
                <input
                  name="name"
                  required
                  minLength={2}
                  defaultValue={profile.user?.name || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Email (managed by backend; cannot be changed here)">
                <input
                  disabled
                  value={profile.user?.email || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Company name">
                <input
                  name="companyName"
                  defaultValue={profile.companyName || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Mobile">
                <input
                  name="mobile"
                  type="tel"
                  required
                  defaultValue={profile.mobile || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Address" className="md:col-span-2 lg:col-span-2">
                <input
                  name="address"
                  required
                  minLength={5}
                  defaultValue={profile.address || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="City">
                <input
                  name="city"
                  required
                  minLength={2}
                  defaultValue={profile.city || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="State">
                <input
                  name="state"
                  required
                  minLength={2}
                  defaultValue={profile.state || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Country">
                <input
                  name="country"
                  required
                  minLength={2}
                  defaultValue={profile.country || ""}
                  className={`${inputClass} w-full`}
                />
              </Field>
              <Field label="Business type">
                <select
                  name="businessType"
                  defaultValue={profile.businessType || "Individual"}
                  className={`${inputClass} w-full`}
                >
                  <option>Individual</option>
                  <option>Company</option>
                  <option>Agency</option>
                  <option>Freelancer</option>
                  <option>Other</option>
                </select>
              </Field>
              {message && (
                <p
                  role="status"
                  className="break-words text-sm text-slate-300 md:col-span-2 lg:col-span-3"
                >
                  {message}
                </p>
              )}
              <div className="flex flex-col gap-2 sm:flex-row md:col-span-2 lg:col-span-3">
                <button
                  type="submit"
                  className={`${buttonClass} w-full sm:w-auto`}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? "Saving..." : "Save profile"}
                </button>
              </div>
            </form>
          </Panel>
        )
      )}
    </div>
  );
}

