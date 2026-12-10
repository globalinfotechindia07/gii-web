"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import {
  Activity, ArrowUpRight, BadgeCheck, BriefcaseBusiness, ChartNoAxesCombined,
  CircleDollarSign, LogOut, ShieldCheck, Sparkles, Users,
} from "lucide-react";
import { getAdminDashboardSummary, getCurrentUser, logout } from "../../../services";

const number = (value) => Number(value || 0).toLocaleString("en-IN");
const currency = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(Number(value ?? 0));

function StatCard({ label, value, detail, Icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    rose: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-2.5 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
          {detail && <p className="mt-1.5 text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={`rounded-xl p-3 ring-1 ${tones[tone]}`}><Icon size={20} strokeWidth={1.8} /></span>
      </div>
    </article>
  );
}

function OverviewBar({ label, value, total, color }) {
  const count = Number(value || 0);
  const width = total ? Math.min((count / total) * 100, 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold tabular-nums text-slate-900">{number(count)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function QuickLink({ href, title, description, Icon }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:bg-blue-50/40">
      <span className="rounded-xl bg-blue-50 p-3 text-blue-700"><Icon size={19} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{description}</span>
      </span>
      <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600" />
    </Link>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const userQuery = useQuery({ queryKey: ["currentUser"], queryFn: getCurrentUser, retry: false });
  const summaryQuery = useQuery({
    queryKey: ["adminDashboardSummary"],
    queryFn: getAdminDashboardSummary,
    enabled: userQuery.isSuccess && ["SUPER_ADMIN", "ADMIN"].includes(userQuery.data?.role),
    retry: false,
  });
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => { queryClient.clear(); router.replace("/admin/login"); },
  });

  useEffect(() => {
    if (userQuery.isError) router.replace("/admin/login");
    if (userQuery.isSuccess && !["SUPER_ADMIN", "ADMIN"].includes(userQuery.data?.role)) router.replace("/login");
  }, [userQuery.isError, userQuery.isSuccess, userQuery.data, router]);

  if (userQuery.isPending || !userQuery.data || !["SUPER_ADMIN", "ADMIN"].includes(userQuery.data.role)) {
    return (
      <main className="grid min-h-[60vh] place-items-center text-sm text-slate-600">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600" />
          Checking your admin session...
        </div>
      </main>
    );
  }

  const summary = summaryQuery.data;
  const resellerStatuses = summary?.resellersByStatus || {};
  const leadStatuses = summary?.leadsByStatus || {};
  const resellerTotal = Object.values(resellerStatuses).reduce((sum, count) => sum + Number(count || 0), 0);
  const leadTotal = Number(summary?.totalLeads || 0);
  const firstName = userQuery.data.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <main className="min-w-0">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
              <Sparkles size={14} /> Admin workspace
            </div>
            <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-white min-[420px]:mt-4 sm:text-3xl lg:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Here’s an overview of your reseller operations and business activity.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs sm:flex">
              <span className="portal-brand-badge grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
                {firstName.slice(0, 1).toUpperCase()}
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">{userQuery.data.name}</span>
                <span className="block text-[11px] font-medium text-slate-500">{userQuery.data.role.replaceAll("_", " ")}</span>
              </span>
            </div>
            <button
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
            >
              <LogOut size={16} />
              {logoutMutation.isPending ? "Signing out..." : "Log out"}
            </button>
          </div>
        </header>

        {summaryQuery.isPending && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        )}
        {summaryQuery.isError && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-800">
            Could not load dashboard data. Check that the backend is running and the account has staff access.
          </div>
        )}

        {summary && (
          <>
            <section aria-label="Business summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard label="Total resellers" value={number(resellerTotal)} detail={`${number(resellerStatuses.APPROVED)} active accounts`} Icon={Users} tone="blue" />
              <StatCard label="Total leads" value={number(leadTotal)} detail={`${number(leadStatuses.NEW)} new leads to follow up`} Icon={BriefcaseBusiness} tone="violet" />
              <StatCard label="Lead conversion" value={`${Number(summary.conversionRate || 0)}%`} detail={`${number(summary.convertedLeads)} of ${number(leadTotal)} leads converted`} Icon={Activity} tone="cyan" />
              <StatCard label="Confirmed sales" value={number(summary.salesCount)} detail={`${currency(summary.salesAmount)} total sales`} Icon={ChartNoAxesCombined} tone="emerald" />
              <StatCard label="Commissions due" value={currency(summary.commissionByStatus?.PENDING)} detail="Pending commission payouts" Icon={CircleDollarSign} tone="rose" />
              <StatCard label="Converted leads" value={number(summary.convertedLeads)} detail="Total deals closed by resellers" Icon={BadgeCheck} tone="amber" />
            </section>

            <section className="mt-6 grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Account health</p>
                    <h2 className="mt-1.5 text-xl font-bold text-slate-900">Reseller overview</h2>
                  </div>
                  <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><BadgeCheck size={20} /></span>
                </div>
                <div className="space-y-5">
                  <OverviewBar label="Active" value={resellerStatuses.APPROVED} total={resellerTotal} color="bg-emerald-500" />
                  <OverviewBar label="Pending" value={resellerStatuses.PENDING} total={resellerTotal} color="bg-amber-500" />
                  <OverviewBar label="Inactive / Suspended" value={Number(resellerStatuses.SUSPENDED || 0) + Number(resellerStatuses.REJECTED || 0)} total={resellerTotal} color="bg-rose-500" />
                </div>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">Lead pipeline</p>
                    <h2 className="mt-1.5 text-xl font-bold text-slate-900">Business activity</h2>
                  </div>
                  <span className="rounded-xl bg-violet-50 p-3 text-violet-700"><Activity size={20} /></span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    ["New", "NEW", "text-blue-600"],
                    ["Contacted", "CONTACTED", "text-cyan-600"],
                    ["Interested", "INTERESTED", "text-violet-600"],
                    ["Follow-up", "FOLLOW_UP", "text-amber-600"],
                    ["Converted", "CONVERTED", "text-emerald-600"],
                    ["Lost", "LOST", "text-rose-600"],
                  ].map(([label, key, color]) => (
                    <div key={key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <p className="text-xs font-medium text-slate-500">{label}</p>
                      <p className={`mt-1.5 text-2xl font-bold ${color}`}>{number(leadStatuses[key])}</p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section className="mt-6">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Shortcuts</p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">Manage your workspace</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <QuickLink href="/admin/resellers" title="Manage resellers" description="Activate or deactivate reseller accounts" Icon={Users} />
                <QuickLink href="/admin/assignments" title="Project access" description="Assign projects and review requests" Icon={BriefcaseBusiness} />
                <QuickLink href="/admin/reports" title="View reports" description="Explore business-level analytics" Icon={ChartNoAxesCombined} />
              </div>
            </section>
            <p className="mt-6 text-xs text-slate-500">Summary values come from the authenticated backend reports API.</p>
          </>
        )}
      </div>
    </main>
  );
}
