
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import logo from "../../public/GII.png";

import {
  Menu,
  X,
  Home,
  Server,
  Package,
  Users,
  Briefcase,
  Zap,
  LogIn,
  UserPlus,
  ChevronRight,
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: Server },
  { href: "/portfolio", label: "Portfolio", icon: Package },
  { href: "/services", label: "Services", icon: Server },
  { href: "/our-team", label: "Our Team", icon: Users },
  { href: "/careers", label: "Careers", icon: Briefcase },
];

const Header = () => {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-[70] w-full transition-all duration-300 ${
          scrolled
            ? "bg-slate-950/95 shadow-xl shadow-black/20 backdrop-blur-xl border-b border-white/10"
            : "bg-slate-950/75 backdrop-blur-lg border-b border-white/10"
        }`}
      >
        <nav className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between gap-4 transition-all duration-300 ${
              scrolled ? "h-[72px]" : "h-[82px]"
            }`}
          >
            {/* Logo and Brand */}
            <Link
              href="/"
              className="flex shrink-0 items-center gap-3"
              aria-label="Global Infotech India Home"
            >
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg ring-1 ring-white/20 sm:h-[54px] sm:w-[54px]">
                <Image
                  src={logo}
                  alt="Global Infotech India"
                  width={54}
                  height={54}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-center">
                <h1 className="whitespace-nowrap text-[13px] font-extrabold tracking-tight sm:text-base lg:text-lg">
                  <span className="text-white">GLOBAL </span>
                  <span className="text-blue-400">
                    INFOTECH INDIA
                  </span>
                </h1>

                <span className="mt-1 text-[8px] font-medium uppercase tracking-[2.5px] text-slate-400 sm:text-[9px]">
                  Digital Excellence
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex flex-1 items-center justify-center gap-0.5 2xl:gap-1">
              {navLinks.map(({ href, label }) => {
                const active = isActive(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`relative whitespace-nowrap rounded-lg px-2.5 py-3 text-[12px] font-semibold transition-all duration-200 2xl:px-3 2xl:text-[13px] ${
                      active
                        ? "text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {label}

                    <span
                      className={`absolute bottom-1.5 left-3 right-3 h-[2px] rounded-full bg-blue-500 transition-all duration-200 ${
                        active
                          ? "scale-x-100 opacity-100"
                          : "scale-x-0 opacity-0"
                      }`}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Desktop Account Actions */}
            <div className="hidden xl:flex shrink-0 items-center gap-2">
              <Link
                href="/login"
                className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/20 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:border-blue-400 hover:bg-white/5 2xl:text-sm"
              >
                <LogIn size={15} />
                Login
              </Link>

              <Link
                href="/register"
                className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 2xl:text-sm"
              >
                <UserPlus size={15} />
                Become Reseller
              </Link>
            </div>

            {/* Mobile and Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-blue-400 hover:bg-white/10 xl:hidden"
            >
              {isOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Tablet and Mobile Navigation Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-[80] xl:hidden">
          {/* Overlay */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm"
          />

          {/* Drawer */}
          <aside className="absolute right-0 top-0 flex h-full w-[min(88vw,390px)] flex-col border-l border-white/10 bg-slate-950 shadow-2xl">
            {/* Drawer Header */}
            <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-5">
              <Link
                href="/"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3"
              >
                <Image
                  src={logo}
                  alt="GII Logo"
                  width={43}
                  height={43}
                  className="rounded-full bg-white object-cover"
                />

                <div>
                  <p className="text-sm font-extrabold text-white">
                    GLOBAL <span className="text-blue-400">INFOTECH</span>
                  </p>
                  <p className="text-[9px] uppercase tracking-[2px] text-slate-400">
                    Digital Excellence
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white transition hover:bg-white/10"
              >
                <X size={21} />
              </button>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 space-y-2 overflow-y-auto px-5 py-7">
              <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
                Navigation
              </p>

              {navLinks.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center justify-between rounded-xl px-4 py-3.5 transition-all duration-200 ${
                      active
                        ? "border border-blue-500/20 bg-blue-600/15 text-blue-400"
                        : "border border-transparent text-slate-300 hover:border-white/10 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <Icon size={19} />
                      <span className="text-sm font-semibold">
                        {label}
                      </span>
                    </span>

                    <ChevronRight
                      size={17}
                      className={active ? "text-blue-400" : "text-slate-600"}
                    />
                  </Link>
                );
              })}
            </div>

            {/* Account Actions */}
            <div className="space-y-3 border-t border-white/10 p-5">
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-3.5 text-sm font-bold text-white transition hover:bg-white/5"
              >
                <LogIn size={18} />
                Login
              </Link>

              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
              >
                <UserPlus size={18} />
                Become Reseller
              </Link>

              <Link
                href="/admin/login"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 py-2 text-xs font-medium text-slate-500 transition hover:text-blue-400"
              >
                <Zap size={15} />
                Admin Login
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Header;
