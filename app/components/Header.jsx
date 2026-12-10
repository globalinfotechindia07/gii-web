"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LogIn, Menu, Rocket, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/resell", label: "Products" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/our-team", label: "Our Team" },
  { href: "/careers", label: "Careers" },
];

export default function Header() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-dark-outline-variant bg-dark-surface-container/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3 py-3 sm:px-5 lg:px-6">
        {/* Brand Mark */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dark-outline-variant bg-white p-1 shadow-sm sm:h-11 sm:w-11">
            <Image
              src="/GII.png"
              alt="Global Infotech India Logo"
              width={44}
              height={44}
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-headline text-sm font-bold tracking-tight text-dark-on-surface min-[400px]:text-base sm:text-[21px]">
              GLOBAL INFOTECH INDIA
            </span>
            <span className="truncate font-body text-[9px] font-bold uppercase tracking-[0.12em] text-brand-red sm:text-[11px] sm:tracking-[0.14em]">
              Digital Excellence
            </span>
          </div>
        </Link>

        {/* Primary Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-body text-[15px] font-medium transition-colors ${active
                  ? "border-b-2 border-brand-red pb-1 font-semibold text-dark-on-surface"
                  : "text-dark-on-surface-variant hover:text-brand-red"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Header Actions */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/login"
            className="hidden items-center justify-center gap-2 rounded-md border border-dark-outline-variant bg-dark-surface-container px-4 py-2.5 font-body text-sm font-semibold text-dark-primary shadow-xs transition-colors hover:bg-dark-surface-container-high sm:inline-flex"
          >
            <LogIn size={16} />
            <span>Login</span>
          </Link>

          <Link
            href="/register"
            className="hidden items-center justify-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-4 py-2.5 font-body text-sm font-semibold text-on-cta-red shadow-md transition-opacity hover:opacity-95 sm:inline-flex sm:px-5"
          >
            <Rocket size={16} />
            <span>Become Reseller</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setIsOpen((prev) => !prev)}
            className="grid h-10 w-10 place-items-center rounded-md border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:bg-dark-surface-container-high lg:hidden"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-dark-outline-variant bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-md px-3 py-2.5 font-body text-sm font-medium ${active
                    ? "bg-blue-50 font-semibold text-dark-primary"
                    : "text-dark-on-surface-variant hover:bg-slate-50 hover:text-dark-on-surface"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-dark-outline-variant/60 pt-4">
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-dark-outline-variant bg-white px-3 py-2.5 text-sm font-semibold text-dark-primary"
            >
              <LogIn size={15} />
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-3 py-2.5 text-sm font-semibold text-white"
            >
              <Rocket size={15} />
              Reseller
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
