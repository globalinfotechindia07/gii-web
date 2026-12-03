"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import {
  Activity, ArrowUpRight, BadgeCheck, BriefcaseBusiness, ChartNoAxesCombined,
  CircleDollarSign, ClipboardList, LogOut, ShieldCheck, Users,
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
    blue: "bg-blue-500/10 text-blue-300 ring-blue-400/15",
    violet: "bg-violet-500/10 text-violet-300 ring-violet-400/15",
    cyan: "bg-cyan-500/10 text-cyan-300 ring-cyan-400/15",
    emerald: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/15",
    amber: "bg-amber-500/10 text-amber-300 ring-amber-400/15",
    rose: "bg-rose-500/10 text-rose-300 ring-rose-400/15",
  };
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-900/75 p-4 shadow-lg shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-slate-900 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">{label}</p>
          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</p>
          {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={`rounded-xl p-3 ring-1 ${tones[tone]}`}><Icon size={20} strokeWidth={1.8} /></span>
      </div>
      <div className="pointer-events-none absolute -bottom-10 -right-8 h-24 w-24 rounded-full bg-white/[0.02] transition group-hover:scale-125" />
    </article>
  );
}

function OverviewBar({ label, value, total, color }) {
  const count = Number(value || 0);
  const width = total ? Math.min((count / total) * 100, 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-300">{label}</span>
        <span className="font-semibold tabular-nums text-white">{number(count)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function QuickLink({ href, title, description, Icon }) {
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-xl border border-white/[0.08] bg-slate-950/50 p-4 transition hover:border-blue-400/30 hover:bg-blue-500/[0.06]">
      <span className="rounded-xl bg-blue-500/10 p-3 text-blue-300"><Icon size={19} /></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold text-white">{title}</span><span className="mt-1 block text-xs text-slate-500">{description}</span></span>
      <ArrowUpRight size={17} className="shrink-0 text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-300" />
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
    return <main className="grid min-h-[60vh] place-items-center text-sm text-slate-400"><div className="flex items-center gap-3"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-400" />Checking your admin session...</div></main>;
  }

  const summary = summaryQuery.data;
  const resellerStatuses = summary?.resellersByStatus || {};
  const leadStatuses = summary?.leadsByStatus || {};
  const resellerTotal = Object.values(resellerStatuses).reduce((sum, count) => sum + Number(count || 0), 0);
  const leadTotal = Number(summary?.totalLeads || 0);
  const firstName = userQuery.data.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <main className="relative isolate min-w-0 min-h-[calc(100vh-4rem)] overflow-hidden rounded-2xl bg-[#080d1b] px-3 pb-8 pt-5 min-[420px]:px-4 sm:rounded-3xl sm:px-6 sm:pb-10 sm:pt-6 lg:px-8">
      <div className="pointer-events-none absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute left-1/3 top-64 -z-10 h-64 w-64 rounded-full bg-violet-500/[0.07] blur-3xl" />
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/15 bg-blue-400/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300"><ShieldCheck size={14} /> Admin workspace</div>
            <h1 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">Welcome back, {firstName}</h1>
            <p className="mt-2 text-sm text-slate-400">Here’s an overview of your reseller operations and business activity.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-slate-900/70 px-3 py-2 sm:flex"><span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 text-sm font-bold text-white">{firstName.slice(0, 1).toUpperCase()}</span><span><span className="block text-sm font-medium text-white">{userQuery.data.name}</span><span className="block text-[11px] text-slate-500">{userQuery.data.role.replaceAll("_", " ")}</span></span></div>
            <button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-rose-400/25 hover:bg-rose-500/[0.07] hover:text-rose-200 disabled:opacity-60"><LogOut size={16} />{logoutMutation.isPending ? "Signing out..." : "Log out"}</button>
          </div>
        </header>

        {summaryQuery.isPending && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl border border-white/[0.06] bg-slate-900/70" />)}</div>}
        {summaryQuery.isError && <div role="alert" className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.07] p-5 text-sm text-rose-200">Could not load dashboard data. Check that the backend is running and the account has staff access.</div>}

        {summary && <>
          <section aria-label="Business summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Resellers" value={number(resellerTotal)} detail={`${number(resellerStatuses.APPROVED)} approved and active`} Icon={Users} tone="blue" />
            <StatCard label="Pending applications" value={number(resellerStatuses.PENDING)} detail={`${number(resellerStatuses.SUSPENDED)} currently suspended`} Icon={ClipboardList} tone="amber" />
            <StatCard label="Total leads" value={number(leadTotal)} detail={`${number(leadStatuses.NEW)} new leads to follow up`} Icon={BriefcaseBusiness} tone="violet" />
            <StatCard label="Lead conversion" value={`${Number(summary.conversionRate || 0)}%`} detail={`${number(summary.convertedLeads)} of ${number(leadTotal)} leads converted`} Icon={Activity} tone="cyan" />
            <StatCard label="Confirmed sales" value={number(summary.salesCount)} detail={`${currency(summary.salesAmount)} total sales`} Icon={ChartNoAxesCombined} tone="emerald" />
            <StatCard label="Commissions due" value={currency(summary.commissionByStatus?.PENDING)} detail="Pending commission approvals" Icon={CircleDollarSign} tone="rose" />
          </section>

          <section className="mt-6 grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <article className="rounded-2xl border border-white/[0.08] bg-slate-900/65 p-5 sm:p-6">
              <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">Account health</p><h2 className="mt-2 text-xl font-bold text-white">Reseller overview</h2></div><span className="rounded-xl bg-emerald-500/10 p-3 text-emerald-300"><BadgeCheck size={20} /></span></div>
              <div className="space-y-5">
                <OverviewBar label="Approved" value={resellerStatuses.APPROVED} total={resellerTotal} color="bg-emerald-400" />
                <OverviewBar label="Pending review" value={resellerStatuses.PENDING} total={resellerTotal} color="bg-amber-400" />
                <OverviewBar label="Suspended" value={resellerStatuses.SUSPENDED} total={resellerTotal} color="bg-rose-400" />
                <OverviewBar label="Rejected" value={resellerStatuses.REJECTED} total={resellerTotal} color="bg-slate-500" />
              </div>
            </article>
            <article className="rounded-2xl border border-white/[0.08] bg-slate-900/65 p-5 sm:p-6">
              <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Lead pipeline</p><h2 className="mt-2 text-xl font-bold text-white">Business activity</h2></div><span className="rounded-xl bg-violet-500/10 p-3 text-violet-300"><Activity size={20} /></span></div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[["New", "NEW", "text-blue-300"], ["Contacted", "CONTACTED", "text-cyan-300"], ["Interested", "INTERESTED", "text-violet-300"], ["Follow-up", "FOLLOW_UP", "text-amber-300"], ["Converted", "CONVERTED", "text-emerald-300"], ["Lost", "LOST", "text-rose-300"]].map(([label, key, color]) => <div key={key} className="rounded-xl border border-white/[0.06] bg-slate-950/55 p-4"><p className="text-xs text-slate-500">{label}</p><p className={`mt-2 text-2xl font-bold ${color}`}>{number(leadStatuses[key])}</p></div>)}</div>
            </article>
          </section>

          <section className="mt-6"><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Shortcuts</p><h2 className="mt-1 text-lg font-bold text-white">Manage your workspace</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><QuickLink href="/admin/applications" title="Review applications" description="Approve verified reseller applications" Icon={ClipboardList} /><QuickLink href="/admin/assignments" title="Project access" description="Assign projects and review requests" Icon={BriefcaseBusiness} /><QuickLink href="/admin/reports" title="View reports" description="Explore business-level analytics" Icon={ChartNoAxesCombined} /></div></section>
          <p className="mt-6 text-xs text-slate-600">Summary values come from the authenticated backend reports API.</p>
        </>}
      </div>
    </main>
  );
}
