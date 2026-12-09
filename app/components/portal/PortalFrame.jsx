"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect } from "react";
import {
  Activity, Bell, Briefcase, ChartNoAxesCombined, ClipboardList, FileText, FolderKanban,
  LayoutDashboard, LogOut, Package, Settings, Tags, UserRound, Users,
  WalletCards, CalendarClock, Store, UserCog, UserCheck,
} from "lucide-react";
import { getCurrentUser, logout } from "../../../services";

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];
const RESELLER_ROLES = ["RESELLER"];

const adminNav = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ["Reseller Applications", "/admin/applications", ClipboardList],
  ["Resellers", "/admin/resellers", Users],
  ["Product Categories", "/admin/categories", Tags],
  ["Products", "/admin/products", Package],
  ["Projects", "/admin/projects", FolderKanban],
  ["Project Assignments", "/admin/assignments", UserCheck],
  ["Documents & Resources", "/admin/documents", FileText],
  ["Sales Management", "/admin/sales", WalletCards],
  ["Reports & Analytics", "/admin/reports", ChartNoAxesCombined],
  ["Careers Management", "/admin/careers", Briefcase],
  ["Career Applications", "/admin/career-applications", FileText],
  ["Admin Management", "/admin/admins", UserCog],
  ["Notifications", "/admin/notifications", Bell],
  ["Settings", "/admin/settings", Settings],
  ["Activity Logs", "/admin/activity-logs", Activity],
];
const resellerNav = [
  ["Dashboard", "/reseller/dashboard", LayoutDashboard],
  ["Browse Projects", "/reseller/browse", Store],
  ["My Projects", "/reseller/projects", Briefcase],
  ["My Leads", "/reseller/my-leads", Users],
  ["Follow-ups", "/reseller/follow-ups", CalendarClock],
  ["My Sales", "/reseller/sales", WalletCards],
  ["Documents", "/reseller/documents", FileText],
  ["Notifications", "/reseller/notifications", Bell],
  ["Profile", "/reseller/profile", UserRound],
];

export default function PortalFrame({ area, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const loginPath = area === "admin" ? "/admin/login" : "/login";
  const bypass = pathname === "/admin/login" || pathname === "/reseller/auth";
  const userQuery = useQuery({ queryKey: ["currentUser"], queryFn: getCurrentUser, retry: false, enabled: !bypass });
  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => { queryClient.clear(); router.replace(loginPath); },
  });
  const expected = area === "admin" ? ADMIN_ROLES : RESELLER_ROLES;

  useEffect(() => {
    if (bypass) return;
    if (userQuery.isError) router.replace(loginPath);
    if (userQuery.isSuccess && !expected.includes(userQuery.data?.role)) {
      router.replace(userQuery.data?.role === "RESELLER" ? "/reseller/dashboard" : "/admin/dashboard");
    }
  }, [bypass, userQuery.isError, userQuery.isSuccess, userQuery.data, router, loginPath, expected]);

  if (bypass) return children;
  if (userQuery.isPending || !userQuery.data || !expected.includes(userQuery.data.role)) {
    return <main className="min-h-screen bg-slate-950 p-10 text-center text-slate-300">Checking your session...</main>;
  }

  const links = area === "admin" ? adminNav : resellerNav;
  const active = links.find(([, href]) => pathname === href)?.[1];

  const portalLabel = area === "admin" ? "ADMIN" : "RESELLER";
  return (
    <div className="portal-content min-h-screen overflow-x-hidden bg-[#070b16] text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/[0.07] bg-[#080d1b] shadow-2xl shadow-black/20 lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Link href={area === "admin" ? "/admin/dashboard" : "/reseller/dashboard"} className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/[0.03]">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-black text-white shadow-lg shadow-blue-950/50">G</span>
            <span><span className="block text-base font-black tracking-wide text-white">GII <span className="text-blue-300">{portalLabel}</span></span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">Management portal</span></span>
          </Link>
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-slate-700 to-slate-800 text-sm font-bold text-blue-200">{userQuery.data.name?.trim().slice(0, 1).toUpperCase() || "U"}</span>
            <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-200">{userQuery.data.name}</span><span className="mt-0.5 block truncate text-[11px] text-slate-500">{userQuery.data.role.replaceAll("_", " ")}</span></span>
            <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]" title="Signed in" />
          </div>
        </div>
        <div className="mx-5 mb-2 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <nav aria-label={`${portalLabel.toLowerCase()} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">Workspace</p>
          {links.map(([label, href, Icon]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-150 ${active === href ? "bg-gradient-to-r from-blue-500/20 to-indigo-500/[0.08] text-blue-200 shadow-sm shadow-blue-950/20" : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100"}`}>
            {active === href && <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-blue-400" />}
            <Icon size={17} strokeWidth={active === href ? 2.2 : 1.8} className={active === href ? "text-blue-300" : "text-slate-500 transition group-hover:text-slate-300"} />{label}
          </Link>)}
        </nav>
        <div className="border-t border-white/[0.07] p-3">
          <button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-3 text-sm font-medium text-slate-400 transition hover:border-rose-400/20 hover:bg-rose-500/[0.06] hover:text-rose-200 disabled:opacity-50"><LogOut size={17} />{logoutMutation.isPending ? "Signing out..." : "Log out"}</button>
          <p className="mt-3 text-center text-[10px] text-slate-700">Global Infotech India · Secure portal</p>
        </div>
      </aside>
      <div className="min-w-0 lg:pl-72">
        <div className="fixed inset-x-0 top-0 z-20 border-b border-white/[0.08] bg-[#080d1b]/95 shadow-lg shadow-black/10 backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center justify-between px-4"><Link href={area === "admin" ? "/admin/dashboard" : "/reseller/dashboard"} className="flex items-center gap-2.5 font-bold text-white"><span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-black">G</span>GII <span className="text-blue-300">{portalLabel}</span></Link><button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300">{logoutMutation.isPending ? "Signing out..." : "Log out"}</button></div>
          <nav aria-label={`${portalLabel.toLowerCase()} navigation`} className="flex gap-1.5 overflow-x-auto px-3 pb-2.5">{links.map(([label, href]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${pathname === href ? "bg-blue-500/20 text-blue-200 ring-1 ring-blue-300/20" : "bg-white/[0.035] text-slate-400 hover:text-slate-100"}`}>{label}</Link>)}</nav>
        </div>
        <div className="min-h-screen min-w-0 px-3 pb-8 pt-[7.25rem] min-[420px]:px-4 sm:px-6 sm:pb-10 sm:pt-[7.5rem] lg:px-8 lg:pt-8">{children}</div>
      </div>
    </div>
  );
}






