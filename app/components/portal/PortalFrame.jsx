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

  return (
    <div className="portal-content min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-white/10 bg-slate-950 lg:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <Link href={area === "admin" ? "/admin/dashboard" : "/reseller/dashboard"} className="font-black tracking-wide text-white">GII <span className="text-blue-400">{area === "admin" ? "ADMIN" : "RESELLER"}</span></Link>
          <p className="mt-1 truncate text-xs text-slate-500">{userQuery.data.name} · {userQuery.data.role.replaceAll("_", " ")}</p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {links.map(([label, href, Icon]) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active === href ? "bg-blue-600/20 text-blue-300" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
            <Icon size={17} />{label}
          </Link>)}
        </nav>
        <button onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="m-3 flex items-center gap-3 rounded-lg border border-white/10 px-3 py-3 text-sm text-slate-300 hover:bg-white/5 disabled:opacity-50"><LogOut size={17} />{logoutMutation.isPending ? "Signing out..." : "Logout"}</button>
      </aside>
      <div className="lg:pl-72">
        <div className="fixed inset-x-0 top-0 z-20 border-b border-white/10 bg-slate-950/95 backdrop-blur lg:hidden">
          <div className="flex h-14 items-center justify-between px-4"><span className="font-bold">GII {area === "admin" ? "Admin" : "Reseller"}</span><button onClick={() => logoutMutation.mutate()} className="text-sm text-slate-300">Logout</button></div>
          <nav className="flex gap-1 overflow-x-auto px-2 pb-2">{links.map(([label, href]) => <Link key={href} href={href} className={`shrink-0 rounded-md px-3 py-2 text-xs ${pathname === href ? "bg-blue-600 text-white" : "bg-white/5 text-slate-300"}`}>{label}</Link>)}</nav>
        </div>
        <div className="min-h-screen px-4 pb-10 pt-28 sm:px-8 lg:pt-8">{children}</div>
      </div>
    </div>
  );
}






