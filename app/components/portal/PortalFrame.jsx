"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Activity, Bell, BellRing, Briefcase, ChartNoAxesCombined, ChevronDown, FileText, FolderKanban,
  HelpCircle, LayoutDashboard, LogOut, Menu, MessageSquare, Package, Settings, ShieldCheck, Sparkles, Star, Tags, UserRound, Users,
  WalletCards, CalendarClock, Store, UserCog, UserCheck, X, Check, MapPin, Scale
} from "lucide-react";
import { apiGet, apiPatch, getCurrentUser, logout } from "../../../services";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"];
const RESELLER_ROLES = ["RESELLER"];

const adminNav = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ["Resellers", "/admin/resellers", Users],
  ["Chat", "/admin/chat", MessageSquare],
  ["Product Categories", "/admin/categories", Tags],
  ["Products", "/admin/products", Package],
  ["Projects", "/admin/projects", FolderKanban],
  ["Project Assignments", "/admin/assignments", UserCheck],
  ["Documents & Resources", "/admin/documents", FileText],
  ["Sales Management", "/admin/sales", WalletCards],
  ["Reports & Analytics", "/admin/reports", ChartNoAxesCombined],
  ["Careers Management", "/admin/careers", Briefcase],
  ["Career Applications", "/admin/career-applications", FileText],
  ["Contact Settings", "/admin/contact-settings", MapPin],
  ["Hero Section", "/admin/hero", Sparkles],
  ["Testimonials", "/admin/testimonials", Star],
  ["FAQ", "/admin/faqs", HelpCircle],
  ["Why Choose Us", "/admin/why-choose-us", ShieldCheck],
  ["Industry Partners", "/admin/partners", Store],
  ["Legal Pages", "/admin/legal", Scale],
  ["Portfolio Management", "/admin/portfolio", FolderKanban],
  ["Team Management", "/admin/team", Users],
  ["Admin Management", "/admin/admins", UserCog],
  ["Notifications", "/admin/notifications", Bell],
  ["Settings", "/admin/settings", Settings],
  ["Activity Logs", "/admin/activity-logs", Activity],
];

const resellerNav = [
  ["Dashboard", "/reseller/dashboard", LayoutDashboard],
  ["Browse Projects", "/reseller/browse", Store],
  ["My Projects", "/reseller/projects", Briefcase],
  ["Chat with Admin", "/reseller/chat", MessageSquare],
  ["My Leads", "/reseller/my-leads", Users],
  ["Follow-ups", "/reseller/follow-ups", CalendarClock],
  ["My Sales", "/reseller/sales", WalletCards],
  ["Documents", "/reseller/documents", FileText],
  ["Notifications", "/reseller/notifications", Bell],
  ["Profile", "/reseller/profile", UserRound],
];

function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const onToast = (e) => {
      const { message, type = "success" } = e.detail || {};
      if (!message) return;
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    };
    window.addEventListener("gii:toast", onToast);
    return () => window.removeEventListener("gii:toast", onToast);
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="fixed right-4 top-20 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all ${t.type === "error"
            ? "border-rose-200 bg-rose-50/95 text-rose-800"
            : "border-emerald-200 bg-emerald-50/95 text-emerald-800"
            }`}
        >
          <span className="mt-0.5 shrink-0">
            {t.type === "error" ? <X size={16} /> : <Check size={16} />}
          </span>
          <span className="flex-1 break-words">{t.message}</span>
          <button
            type="button"
            onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
            className="shrink-0 opacity-60 hover:opacity-100"
            aria-label="Close notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function PortalFrame({ area, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pushPerm, setPushPerm] = useState(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"
  );
  const lastSeenNotifIdRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const loginPath = area === "admin" ? "/admin/login" : "/login";
  const bypass = pathname === "/admin/login" || pathname === "/reseller/auth";
  const userQuery = useQuery({ queryKey: ["currentUser"], queryFn: getCurrentUser, retry: false, enabled: !bypass });
  const expected = area === "admin" ? ADMIN_ROLES : RESELLER_ROLES;
  const authed = !bypass && userQuery.isSuccess && expected.includes(userQuery.data?.role);

  const notificationsQuery = useQuery({
    queryKey: ["portalHeaderNotifications"],
    queryFn: () => apiGet("/notifications", { page: 1, limit: 10 }),
    enabled: authed,
    refetchInterval: 15000,
  });

  const markRead = useMutation({
    mutationFn: (id) => apiPatch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["portalHeaderNotifications"] });
      queryClient.invalidateQueries({ queryKey: ["portalNotifications"] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSettled: () => {
      queryClient.clear();
      router.replace(loginPath);
    },
  });

  useEffect(() => {
    if (bypass) return;
    if (userQuery.isError) router.replace(loginPath);
    if (userQuery.isSuccess && !expected.includes(userQuery.data?.role)) {
      router.replace(userQuery.data?.role === "RESELLER" ? "/reseller/dashboard" : "/admin/dashboard");
    }
  }, [bypass, userQuery.isError, userQuery.isSuccess, userQuery.data, router, loginPath, expected]);

  // Close dropdowns on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  // Trigger browser push notification when new unread notifications arrive
  useEffect(() => {
    const items = notificationsQuery.data?.items || [];
    if (!items.length) return;
    const latestId = items[0]?.id;
    if (lastSeenNotifIdRef.current === null) {
      lastSeenNotifIdRef.current = latestId;
      return;
    }
    if (latestId && latestId > lastSeenNotifIdRef.current) {
      const fresh = items.filter((n) => n.id > lastSeenNotifIdRef.current && !n.isRead);
      lastSeenNotifIdRef.current = latestId;
      if (
        fresh.length > 0 &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const first = fresh[0];
        try {
          new Notification(first.title || "GII Notification", {
            body: first.message || "You have a new update.",
          });
        } catch {
          /* ignore notification errors on restricted environments */
        }
      }
    }
  }, [notificationsQuery.data]);

  const requestPushPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const res = await Notification.requestPermission();
      setPushPerm(res);
      if (res === "granted") {
        new Notification("GII Alerts Enabled", {
          body: "You will now receive instant push notifications.",
        });
      }
    } catch {
      /* ignore */
    }
  };

  if (bypass) return children;
  if (userQuery.isPending || !userQuery.data || !expected.includes(userQuery.data.role)) {
    return (
      <main className={`${poppins.className} min-h-screen bg-[#f8fafc] p-10 text-center text-slate-700`}>
        Checking your session...
      </main>
    );
  }

  const links = area === "admin" ? adminNav : resellerNav;
  const activeItem = links.find(([, href]) => pathname === href);
  const active = activeItem?.[1];
  const pageTitle = activeItem?.[0] || (area === "admin" ? "Admin Portal" : "Reseller Portal");
  const portalLabel = area === "admin" ? "ADMIN" : "RESELLER";

  const notifications = notificationsQuery.data?.items || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const notifPageHref = area === "admin" ? "/admin/notifications" : "/reseller/notifications";

  return (
    <div className={`${poppins.className} portal-content min-h-screen overflow-x-clip bg-[#f8fafc] text-slate-900`}>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-68 flex-col border-r border-slate-200 bg-white shadow-xs lg:flex">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Link
            href={area === "admin" ? "/admin/dashboard" : "/reseller/dashboard"}
            className="flex items-center gap-3"
          >
            <span className="portal-brand-badge grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-base font-extrabold text-white shadow-sm">
              G
            </span>
            <span>
              <span className="block text-sm font-bold tracking-wide text-slate-900">
                GII <span className="text-blue-600">{portalLabel}</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Management portal
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label={`${portalLabel.toLowerCase()} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>
          {links.map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={active === href ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-150 ${active === href
                ? "bg-blue-50 font-semibold text-blue-700"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
            >
              {active === href && (
                <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-blue-600" />
              )}
              <Icon
                size={17}
                strokeWidth={active === href ? 2.2 : 1.8}
                className={active === href ? "text-blue-600" : "text-slate-500 transition group-hover:text-slate-800"}
              />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-slate-200 px-4 py-3">
          <p className="text-center text-[10px] font-medium text-slate-400">
            Global Infotech India · Secure portal
          </p>
        </div>
      </aside>

      {/* Main Column with Fixed Top Header */}
      <div className="min-w-0 pt-16 lg:pl-68">
        <header className="fixed inset-x-0 top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 shadow-xs backdrop-blur-md sm:px-6 lg:left-68 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:bg-slate-100 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">{pageTitle}</p>
            </div>
          </div>

          {/* Right Side: Push Enable + Notifications Bell + User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {pushPerm === "default" && (
              <button
                type="button"
                onClick={requestPushPermission}
                className="hidden items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 sm:inline-flex"
              >
                <BellRing size={14} />
                Enable push alerts
              </button>
            )}

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="portal-brand-badge absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-sm font-bold text-slate-900">Notifications</span>
                    <div className="flex items-center gap-2">
                      {pushPerm === "default" && (
                        <button
                          type="button"
                          onClick={requestPushPermission}
                          className="text-[11px] font-semibold text-blue-600 hover:underline sm:hidden"
                        >
                          Enable push
                        </button>
                      )}
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        className={`flex items-start justify-between gap-2 px-4 py-3 text-xs ${n.isRead ? "bg-white" : "bg-blue-50/50"
                          }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-900">{n.title}</p>
                          <p className="mt-0.5 text-slate-600 line-clamp-2">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.isRead && (
                          <button
                            type="button"
                            title="Mark as read"
                            onClick={() => markRead.mutate(n.id)}
                            className="shrink-0 rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100"
                          >
                            <Check size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                    {!notifications.length && (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    )}
                  </div>
                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-center">
                    <Link
                      href={notifPageHref}
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-slate-50 sm:px-3"
              >
                <span className="portal-brand-badge grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white">
                  {userQuery.data.name?.trim().slice(0, 1).toUpperCase() || "U"}
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-[140px] truncate text-xs font-semibold text-slate-900">
                    {userQuery.data.name}
                  </span>
                  <span className="block text-[10px] font-medium text-slate-500">
                    {userQuery.data.role.replaceAll("_", " ")}
                  </span>
                </span>
                <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{userQuery.data.name}</p>
                    <p className="truncate text-xs text-slate-500">{userQuery.data.email}</p>
                    <p className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      {userQuery.data.role.replaceAll("_", " ")}
                    </p>
                  </div>
                  <div className="p-1.5">
                    {area === "reseller" && (
                      <Link
                        href="/reseller/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <UserRound size={15} />
                        My Profile
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => logoutMutation.mutate()}
                      disabled={logoutMutation.isPending}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <LogOut size={15} />
                      {logoutMutation.isPending ? "Signing out..." : "Log out"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Slide-Over Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            />
            <aside className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
                <Link
                  href={area === "admin" ? "/admin/dashboard" : "/reseller/dashboard"}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 font-bold text-slate-900"
                >
                  <span className="portal-brand-badge grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white">
                    G
                  </span>
                  <span>
                    GII <span className="text-blue-600">{portalLabel}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileOpen(false)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X size={16} />
                </button>
              </div>
              <nav aria-label={`${portalLabel.toLowerCase()} mobile navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                {links.map(([label, href, Icon]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active === href ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active === href
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                  >
                    <Icon size={17} className={active === href ? "text-blue-600" : "text-slate-500"} />
                    {label}
                  </Link>
                ))}
              </nav>
            </aside>
          </div>
        )}

        <div className="min-h-[calc(100vh-4rem)] min-w-0 px-3 py-5 min-[420px]:px-4 sm:px-6 sm:py-6 lg:px-8">
          {children}
        </div>
      </div>
      <ToastContainer />
    </div>
  );
}
