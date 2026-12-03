"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { getResellerDashboard } from "../../../services";
import { Loading, PageHeading, Panel } from "./ui";

export default function ResellerDashboard() {
  const query = useQuery({ queryKey: ["resellerDashboard"], queryFn: getResellerDashboard, refetchInterval: 15000 });
  if (query.isPending) return <Loading label="Loading your dashboard..." />;
  if (query.isError) return <Panel><p role="alert" className="text-red-300">Could not load your reseller dashboard. Please sign in again or contact support.</p></Panel>;
  const { stats = {}, followUpsDue = [], recentProjects = [] } = query.data;
  const cards = [["My Projects", stats.assignedProjects ?? 0], ["My Leads", stats.totalLeads ?? 0], ["Converted", `${stats.convertedLeads ?? 0} · ${stats.conversionRate ?? 0}%`], ["My Sales", stats.salesCount ?? 0], ["Sales Amount", `₹${Number(stats.salesAmount || 0).toLocaleString("en-IN")}`]];
  return <><PageHeading eyebrow="Reseller portal" title="Dashboard" description="Your personal workspace. Leads, reminders and sales shown here belong to your account." />
    <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{cards.map(([name, value]) => <Panel key={name}><p className="text-xs text-slate-500">{name}</p><p className="mt-2 text-2xl font-bold text-white">{value}</p></Panel>)}</div>
    <div className="grid gap-5 xl:grid-cols-2"><Panel><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-white">Follow-ups due</h2><Link href="/reseller/follow-ups" className="text-sm text-blue-300">View all</Link></div>{followUpsDue.map((lead) => <Link key={lead.id} href="/reseller/follow-ups" className="flex items-center justify-between border-t border-white/5 py-3 text-sm"><span className="text-slate-200">{lead.customerName}</span><span className="text-slate-500">{lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "Due"}</span></Link>)}{!followUpsDue.length && <p className="py-5 text-sm text-slate-500">No follow-ups are due today.</p>}</Panel>
      <Panel><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-white">Recently assigned projects</h2><Link href="/reseller/projects" className="text-sm text-blue-300">My projects</Link></div>{recentProjects.map((project) => <Link key={project.id} href="/reseller/projects" className="flex justify-between border-t border-white/5 py-3 text-sm"><span>{project.name}</span><span className="text-slate-500">{project.product?.name}</span></Link>)}{!recentProjects.length && <p className="py-5 text-sm text-slate-500">No active projects assigned yet.</p>}</Panel>
    </div>
  </>;
}
