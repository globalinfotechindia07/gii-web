"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getAdminDashboardSummary, getCurrentUser, logout } from "../../../services";

function StatCard({ label, value, detail }) {
  return <article className="rounded-xl border border-white/10 bg-slate-900 p-5">
    <p className="text-sm text-slate-400">{label}</p>
    <p className="mt-2 text-3xl font-bold text-white">{value}</p>
    {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
  </article>;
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
    onSettled: () => {
      queryClient.clear();
      router.replace("/admin/login");
    },
  });

  useEffect(() => {
    if (userQuery.isError) router.replace("/admin/login");
    if (userQuery.isSuccess && !["SUPER_ADMIN", "ADMIN"].includes(userQuery.data?.role)) router.replace("/login");
  }, [userQuery.isError, userQuery.isSuccess, userQuery.data, router]);

  if (userQuery.isPending || !userQuery.data || !["SUPER_ADMIN", "ADMIN"].includes(userQuery.data.role)) {
    return <main className="min-h-screen bg-slate-950 px-6 py-40 text-center text-slate-300">Checking your admin session...</main>;
  }

  const summary = summaryQuery.data;
  const resellerStatuses = summary?.resellersByStatus || {};
  const leadStatuses = summary?.leadsByStatus || {};

  return (
    <main className="min-h-screen bg-slate-950 px-4 pb-16 pt-32 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-400">Admin portal</p>
            <h1 className="mt-2 text-3xl font-bold">Dashboard</h1>
            <p className="mt-1 text-slate-400">Signed in as {userQuery.data.name} · {userQuery.data.role.replaceAll("_", " ")}</p>
          </div>
          <button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-60">
            {logoutMutation.isPending ? "Signing out..." : "Log out"}
          </button>
        </header>

        {summaryQuery.isPending && <p className="rounded-xl border border-white/10 bg-slate-900 p-5 text-slate-300">Loading dashboard data...</p>}
        {summaryQuery.isError && <p role="alert" className="rounded-xl border border-red-900 bg-red-950/50 p-5 text-red-200">Could not load dashboard data. Check that the backend is running and the account has staff access.</p>}
        {summary && <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Resellers" value={Object.values(resellerStatuses).reduce((a, n) => a + n, 0)} detail={`${resellerStatuses.APPROVED || 0} approved`} />
            <StatCard label="Pending applications" value={resellerStatuses.PENDING || 0} detail={`${resellerStatuses.SUSPENDED || 0} suspended`} />
            <StatCard label="Total leads" value={summary.totalLeads ?? 0} detail={`${summary.convertedLeads ?? 0} converted`} />
            <StatCard label="Lead conversion" value={`${summary.conversionRate ?? 0}%`} />
            <StatCard label="Confirmed sales" value={summary.salesCount ?? 0} detail={`₹${Number(summary.salesAmount || 0).toLocaleString("en-IN")}`} />
            <StatCard label="Commissions due" value={`₹${Number(summary.commissionByStatus?.PENDING || 0).toLocaleString("en-IN")}`} detail={`${leadStatuses.NEW || 0} new leads`} />
          </section>
          <p className="mt-6 text-xs text-slate-500">Dashboard totals are loaded from the authenticated backend reports API.</p>
        </>}
      </div>
    </main>
  );
}
