"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CalendarClock, ChartNoAxesCombined,
  CircleDollarSign, FolderKanban, Plus, Sparkles, Target, Users,
} from "lucide-react";
import { getResellerDashboard } from "../../../services";

const number = (value) => Number(value || 0).toLocaleString("en-IN");
const currency = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(Number(value ?? 0));

function MetricCard({ label, value, detail, Icon, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
  };
  return (
    <article className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2.5 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
        </div>
        <span className={`shrink-0 rounded-xl p-2.5 ring-1 sm:p-3 ${tones[tone]}`}>
          <Icon size={20} strokeWidth={1.8} />
        </span>
      </div>
      {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
    </article>
  );
}

function SectionHeading({ eyebrow, title, href, linkLabel }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{eyebrow}</p>
        <h2 className="mt-1 text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700 sm:text-sm">
          {linkLabel}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default function ResellerDashboard() {
  const queryClient = useQueryClient();
  const user = queryClient.getQueryData(["currentUser"]);
  const query = useQuery({ queryKey: ["resellerDashboard"], queryFn: getResellerDashboard, refetchInterval: 15000 });
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  if (query.isPending) {
    return (
      <main className="min-w-0 space-y-4 sm:space-y-5">
        <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white sm:h-48 sm:rounded-3xl" />
        <div className="grid gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white sm:h-32" />
          ))}
        </div>
      </main>
    );
  }

  if (query.isError) {
    return (
      <main className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <p role="alert" className="font-semibold text-rose-800">Could not load your dashboard.</p>
        <p className="mt-1 text-sm text-rose-700">Please refresh the page or sign in again.</p>
        <button
          onClick={() => query.refetch()}
          className="mt-4 rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          Try again
        </button>
      </main>
    );
  }

  const { stats = {}, followUpsDue = [], recentProjects = [] } = query.data;
  const cards = [
    { label: "My Projects", value: number(stats.assignedProjects), detail: "Assigned to your account", Icon: FolderKanban, tone: "blue" },
    { label: "My Leads", value: number(stats.totalLeads), detail: "Your private lead list", Icon: Users, tone: "violet" },
    { label: "Converted", value: number(stats.convertedLeads), detail: `${Number(stats.conversionRate || 0)}% conversion rate`, Icon: Target, tone: "cyan" },
    { label: "My Sales", value: number(stats.salesCount), detail: "Confirmed sales", Icon: ChartNoAxesCombined, tone: "emerald" },
    { label: "Sales Amount", value: currency(stats.salesAmount), detail: "From your confirmed sales", Icon: CircleDollarSign, tone: "amber" },
  ];

  return (
    <main className="min-w-0 space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:rounded-3xl sm:p-7 lg:p-8">
        <div className="flex min-w-0 flex-wrap items-end justify-between gap-5 sm:gap-6">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
              <Sparkles size={13} /> Reseller workspace
            </span>
            <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Your projects, leads, follow-ups and sales are together in one private workspace.
            </p>
          </div>
          <div className="grid w-full grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
            <Link
              href="/reseller/browse"
              className="portal-primary-btn inline-flex min-w-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              Browse projects
              <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/reseller/my-leads"
              className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              <Plus size={16} />
              Add a lead
            </Link>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-2 font-medium text-slate-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Account active
          </span>
          <span>Dashboard refreshes automatically</span>
        </div>
      </section>

      <section aria-label="Your performance" className="grid gap-3.5 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map((card) => <MetricCard key={card.label} {...card} />)}
      </section>

      <section className="grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-2">
        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs min-[420px]:p-5 sm:p-6">
          <SectionHeading eyebrow="Stay on track" title="Follow-ups due" href="/reseller/follow-ups" linkLabel="View follow-ups" />
          <div className="divide-y divide-slate-100">
            {followUpsDue.map((lead) => (
              <Link key={lead.id} href="/reseller/follow-ups" className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
                  <CalendarClock size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">{lead.customerName}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{lead.status.replaceAll("_", " ")}</span>
                </span>
                <span className="shrink-0 text-xs font-medium text-amber-700">
                  {lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "Due today"}
                </span>
              </Link>
            ))}
            {!followUpsDue.length && (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-700">
                  <CalendarClock size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-800">You’re all caught up</p>
                <p className="mt-1 text-xs text-slate-500">No follow-ups are due today.</p>
              </div>
            )}
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs min-[420px]:p-5 sm:p-6">
          <SectionHeading eyebrow="Your workspace" title="Recently assigned projects" href="/reseller/projects" linkLabel="My projects" />
          <div className="divide-y divide-slate-100">
            {recentProjects.map((project) => (
              <Link key={project.id} href="/reseller/projects" className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                  <FolderKanban size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600">{project.name}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">{project.product?.name || "Assigned project"}</span>
                </span>
                <ArrowUpRight size={16} className="shrink-0 text-slate-400 transition group-hover:text-blue-600" />
              </Link>
            ))}
            {!recentProjects.length && (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-blue-50 text-blue-700">
                  <FolderKanban size={18} />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-800">No projects assigned yet</p>
                <p className="mt-1 text-xs text-slate-500">Browse available projects or contact your Super Admin.</p>
                <Link href="/reseller/browse" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                  Browse projects
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}
