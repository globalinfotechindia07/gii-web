"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CircleDollarSign,
  FolderKanban,
  MessageSquare,
  RefreshCw,
  Users,
} from "lucide-react";
import { getAdminDashboardSummary, getCurrentUser } from "../../../services";

const number = (value) => Number(value || 0).toLocaleString("en-IN");
const currency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value ?? 0));

function StatCard({ label, value, detail, Icon, tone = "blue", href }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 ring-blue-200",
    violet: "bg-violet-50 text-violet-700 ring-violet-200",
    cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    rose: "bg-rose-50 text-rose-700 ring-rose-200",
  };
  const content = (
    <article className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-600 sm:text-sm">{label}</p>
          <p className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
          {detail && <p className="mt-1.5 truncate text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={`shrink-0 rounded-xl p-2.5 ring-1 sm:p-3 ${tones[tone]}`}>
          <Icon size={20} strokeWidth={1.8} />
        </span>
      </div>
    </article>
  );
  return href ? <Link href={href} className="block min-w-0">{content}</Link> : content;
}

function OverviewBar({ label, value, total, color }) {
  const count = Number(value || 0);
  const width = total ? Math.min((count / total) * 100, 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold tabular-nums text-slate-900">
          {number(count)}
          {total > 0 ? <span className="ml-1 text-xs font-normal text-slate-500">/ {number(total)}</span> : null}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function QuickLink({ href, title, description, Icon, badge }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:bg-blue-50/40"
    >
      <span className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-700">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="truncate">{title}</span>
          {badge > 0 && (
            <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-xs text-slate-500">{description}</span>
      </span>
      <ArrowUpRight
        size={17}
        className="shrink-0 text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600"
      />
    </Link>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  });
  const isStaff =
    userQuery.isSuccess && ["SUPER_ADMIN", "ADMIN"].includes(userQuery.data?.role);

  const summaryQuery = useQuery({
    queryKey: ["adminDashboardSummary"],
    queryFn: getAdminDashboardSummary,
    enabled: isStaff,
    refetchInterval: 30000,
    retry: false,
  });

  useEffect(() => {
    if (userQuery.isError) router.replace("/admin/login");
    if (userQuery.isSuccess && !["SUPER_ADMIN", "ADMIN"].includes(userQuery.data?.role)) {
      router.replace("/login");
    }
  }, [userQuery.isError, userQuery.isSuccess, userQuery.data, router]);

  if (userQuery.isPending || !isStaff) {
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
  const leadStatuses = summary?.leadsByStatus || {};
  const resellerTotal = Number(summary?.totalResellers ?? 0);
  const activeResellers = Number(summary?.activeResellers ?? 0);
  const inactiveResellers = Number(summary?.inactiveResellers ?? 0);
  const totalProjects = Number(summary?.totalProjects ?? 0);
  const activeProjects = Number(summary?.activeProjects ?? 0);
  const unreadChats = Number(summary?.unreadChats ?? 0);
  const leadTotal = Number(summary?.totalLeads ?? 0);
  const firstName = userQuery.data.name?.trim().split(/\s+/)[0] || "Admin";

  return (
    <main className="min-w-0">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Clean compact welcome bar (no duplicate profile/logout header) */}
        <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live overview of resellers, projects, leads, sales, and support chats.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => summaryQuery.refetch()}
              disabled={summaryQuery.isFetching}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60 sm:text-sm"
            >
              <RefreshCw size={15} className={summaryQuery.isFetching ? "animate-spin" : ""} />
              {summaryQuery.isFetching ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              href="/admin/projects"
              className="portal-primary-btn inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 sm:text-sm"
            >
              <FolderKanban size={15} />
              Projects
            </Link>
            <Link
              href="/admin/chat"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 sm:text-sm"
            >
              <MessageSquare size={15} />
              Chat
              {unreadChats > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadChats}
                </span>
              )}
            </Link>
          </div>
        </section>

        {summaryQuery.isPending && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        )}

        {summaryQuery.isError && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-medium text-rose-800"
          >
            Could not load dashboard data. Check that the backend is running and the account has staff access.
          </div>
        )}

        {summary && (
          <>
            <section aria-label="Business summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                href="/admin/resellers"
                label="Resellers"
                value={number(resellerTotal)}
                detail={`${number(activeResellers)} active · ${number(inactiveResellers)} inactive`}
                Icon={Users}
                tone="blue"
              />
              <StatCard
                href="/admin/projects"
                label="Projects"
                value={number(totalProjects)}
                detail={`${number(activeProjects)} active in catalog`}
                Icon={FolderKanban}
                tone="cyan"
              />
              <StatCard
                href="/admin/leads"
                label="Total leads"
                value={number(leadTotal)}
                detail={`${number(leadStatuses.NEW)} new · ${number(summary.conversionRate)}% converted`}
                Icon={BriefcaseBusiness}
                tone="violet"
              />
              <StatCard
                href="/admin/sales"
                label="Confirmed sales"
                value={number(summary.salesCount)}
                detail={`${currency(summary.salesAmount)} total revenue`}
                Icon={ChartNoAxesCombined}
                tone="emerald"
              />
              <StatCard
                href="/admin/commissions"
                label="Commissions due"
                value={currency(summary.commissionByStatus?.PENDING)}
                detail="Pending commission payouts"
                Icon={CircleDollarSign}
                tone="amber"
              />
              <StatCard
                href="/admin/chat"
                label="Unread reseller chats"
                value={number(unreadChats)}
                detail={unreadChats > 0 ? "Messages waiting for reply" : "All reseller chats caught up"}
                Icon={MessageSquare}
                tone="rose"
              />
            </section>

            <section className="grid min-w-0 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                      Live status
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                      Resellers &amp; catalog
                    </h2>
                  </div>
                  <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                    <BadgeCheck size={20} />
                  </span>
                </div>
                <div className="space-y-5">
                  <OverviewBar
                    label="Active resellers"
                    value={activeResellers}
                    total={resellerTotal}
                    color="bg-emerald-500"
                  />
                  <OverviewBar
                    label="Inactive resellers"
                    value={inactiveResellers}
                    total={resellerTotal}
                    color="bg-rose-500"
                  />
                  <OverviewBar
                    label="Active projects"
                    value={activeProjects}
                    total={totalProjects}
                    color="bg-blue-600"
                  />
                </div>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
                      Lead pipeline
                    </p>
                    <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                      Business activity
                    </h2>
                  </div>
                  <span className="rounded-xl bg-violet-50 p-3 text-violet-700">
                    <Activity size={20} />
                  </span>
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
                    <div key={key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
                      <p className="text-xs font-medium text-slate-500">{label}</p>
                      <p className={`mt-1 text-xl font-bold sm:text-2xl ${color}`}>
                        {number(leadStatuses[key])}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <section>
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Quick actions
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">Manage your workspace</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <QuickLink
                  href="/admin/resellers"
                  title="Manage resellers"
                  description="Activate or deactivate reseller accounts"
                  Icon={Users}
                />
                <QuickLink
                  href="/admin/projects"
                  title="Manage projects"
                  description="Add projects, docs, images & demo links"
                  Icon={FolderKanban}
                />
                <QuickLink
                  href="/admin/chat"
                  title="Reseller chat"
                  description="Reply to resellers in real time"
                  Icon={MessageSquare}
                  badge={unreadChats}
                />
                <QuickLink
                  href="/admin/reports"
                  title="View reports"
                  description="Explore sales & performance analytics"
                  Icon={ChartNoAxesCombined}
                />
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
