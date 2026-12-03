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
    blue: "bg-blue-500/10 text-blue-300 ring-blue-400/15",
    violet: "bg-violet-500/10 text-violet-300 ring-violet-400/15",
    cyan: "bg-cyan-500/10 text-cyan-300 ring-cyan-400/15",
    emerald: "bg-emerald-500/10 text-emerald-300 ring-emerald-400/15",
    amber: "bg-amber-500/10 text-amber-300 ring-amber-400/15",
  };
  return <article className="group min-w-0 rounded-2xl border border-white/[0.08] bg-slate-900/75 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/15 hover:bg-slate-900 sm:p-5">
    <div className="flex items-start justify-between gap-2 sm:gap-3"><div className="min-w-0"><p className="text-sm font-medium text-slate-400">{label}</p><p className="mt-3 break-words text-xl font-bold tracking-tight text-white min-[420px]:text-2xl sm:text-3xl">{value}</p></div><span className={`shrink-0 rounded-xl p-2.5 ring-1 sm:p-3 ${tones[tone]}`}><Icon size={20} strokeWidth={1.8} /></span></div>
    {detail && <p className="mt-2 text-xs text-slate-500">{detail}</p>}
  </article>;
}

function SectionHeading({ eyebrow, title, href, linkLabel }) {
  return <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:gap-3"><div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">{eyebrow}</p><h2 className="mt-1 text-base font-bold text-white sm:text-lg">{title}</h2></div>{href && <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-blue-300 transition hover:text-blue-200 sm:text-sm">{linkLabel}<ArrowRight size={15} /></Link>}</div>;
}

export default function ResellerDashboard() {
  const queryClient = useQueryClient();
  const user = queryClient.getQueryData(["currentUser"]);
  const query = useQuery({ queryKey: ["resellerDashboard"], queryFn: getResellerDashboard, refetchInterval: 15000 });
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  if (query.isPending) return <main className="min-w-0 space-y-4 sm:space-y-5"><div className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-slate-900/70 sm:h-48 sm:rounded-3xl" /><div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl border border-white/[0.06] bg-slate-900/70 sm:h-32" />)}</div></main>;
  if (query.isError) return <main className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-6"><p role="alert" className="font-semibold text-rose-200">Could not load your dashboard.</p><p className="mt-1 text-sm text-slate-400">Please refresh the page or sign in again.</p><button onClick={() => query.refetch()} className="mt-4 rounded-lg border border-rose-300/20 px-3 py-2 text-sm text-rose-100 transition hover:bg-rose-400/10">Try again</button></main>;

  const { stats = {}, followUpsDue = [], recentProjects = [] } = query.data;
  const cards = [
    { label: "My Projects", value: number(stats.assignedProjects), detail: "Assigned to your account", Icon: FolderKanban, tone: "blue" },
    { label: "My Leads", value: number(stats.totalLeads), detail: "Your private lead list", Icon: Users, tone: "violet" },
    { label: "Converted", value: number(stats.convertedLeads), detail: `${Number(stats.conversionRate || 0)}% conversion rate`, Icon: Target, tone: "cyan" },
    { label: "My Sales", value: number(stats.salesCount), detail: "Confirmed sales", Icon: ChartNoAxesCombined, tone: "emerald" },
    { label: "Sales Amount", value: currency(stats.salesAmount), detail: "From your confirmed sales", Icon: CircleDollarSign, tone: "amber" },
  ];

  return <main className="relative isolate min-w-0 space-y-4 sm:space-y-6">
    <section className="relative overflow-hidden rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#12244b] via-[#111a35] to-[#20183d] p-4 shadow-2xl shadow-blue-950/20 min-[420px]:p-5 sm:rounded-3xl sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/3 h-32 w-32 rounded-full bg-violet-400/[0.08] blur-2xl" />
      <div className="relative flex min-w-0 flex-wrap items-end justify-between gap-5 sm:gap-6">
        <div className="min-w-0 max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-200 min-[420px]:text-xs min-[420px]:tracking-[0.15em]"><Sparkles size={14} /> Reseller workspace</span><h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-white min-[420px]:mt-4 sm:text-3xl lg:text-4xl">Welcome back, {firstName}</h1><p className="mt-3 max-w-xl text-sm leading-6 text-blue-100/70">Your projects, leads, follow-ups and sales are together in one private workspace.</p></div>
        <div className="grid w-full grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3"><Link href="/reseller/browse" className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl bg-blue-500 px-3 py-3 text-center text-xs font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-400 min-[420px]:text-sm sm:px-4">Browse projects<ArrowUpRight size={16} /></Link><Link href="/reseller/my-leads" className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-3 text-center text-xs font-semibold text-white transition hover:bg-white/10 min-[420px]:text-sm sm:px-4"><Plus size={16} />Add a lead</Link></div>
      </div>
      <div className="relative mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5 text-xs text-blue-100/60"><span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" />Account active</span><span>Dashboard refreshes automatically</span></div>
    </section>

    <section aria-label="Your performance" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{cards.map((card) => <MetricCard key={card.label} {...card} />)}</section>

    <section className="grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <article className="min-w-0 rounded-2xl border border-white/[0.08] bg-slate-900/65 p-4 min-[420px]:p-5 sm:p-6">
        <SectionHeading eyebrow="Stay on track" title="Follow-ups due" href="/reseller/follow-ups" linkLabel="View follow-ups" />
        <div className="divide-y divide-white/[0.06]">{followUpsDue.map((lead) => <Link key={lead.id} href="/reseller/follow-ups" className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="rounded-xl bg-amber-400/10 p-2.5 text-amber-300"><CalendarClock size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-200 group-hover:text-white">{lead.customerName}</span><span className="mt-1 block text-xs text-slate-500">{lead.status.replaceAll("_", " ")}</span></span><span className="shrink-0 text-xs text-amber-200">{lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "Due today"}</span></Link>)}{!followUpsDue.length && <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/30 px-4 py-8 text-center"><span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-emerald-500/10 text-emerald-300"><CalendarClock size={18} /></span><p className="mt-3 text-sm font-medium text-slate-300">You’re all caught up</p><p className="mt-1 text-xs text-slate-500">No follow-ups are due today.</p></div>}</div>
      </article>

      <article className="min-w-0 rounded-2xl border border-white/[0.08] bg-slate-900/65 p-4 min-[420px]:p-5 sm:p-6">
        <SectionHeading eyebrow="Your workspace" title="Recently assigned projects" href="/reseller/projects" linkLabel="My projects" />
        <div className="divide-y divide-white/[0.06]">{recentProjects.map((project) => <Link key={project.id} href="/reseller/projects" className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="rounded-xl bg-blue-500/10 p-2.5 text-blue-300"><FolderKanban size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-200 group-hover:text-white">{project.name}</span><span className="mt-1 block truncate text-xs text-slate-500">{project.product?.name || "Assigned project"}</span></span><ArrowUpRight size={16} className="shrink-0 text-slate-600 transition group-hover:text-blue-300" /></Link>)}{!recentProjects.length && <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/30 px-4 py-8 text-center"><span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-blue-500/10 text-blue-300"><FolderKanban size={18} /></span><p className="mt-3 text-sm font-medium text-slate-300">No projects assigned yet</p><p className="mt-1 text-xs text-slate-500">Browse available projects or contact your Super Admin.</p><Link href="/reseller/browse" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-300 hover:text-blue-200">Browse projects<ArrowRight size={14} /></Link></div>}</div>
      </article>
    </section>
  </main>;
}
