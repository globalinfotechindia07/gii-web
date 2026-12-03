"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "../../public/GII.png";
import { Menu, X, Home, Server, Package, Users, Zap, LogIn, UserPlus } from "lucide-react";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeLink, setActiveLink] = useState("/");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/about", label: "About", icon: Server },
    { href: "/portfolio", label: "Portfolio", icon: Package },
    { href: "/services", label: "Services", icon: Server },
    { href: "/our-team", label: "Team", icon: Users },
  ];

  return (
    <header
      className={`fixed w-full z-50 top-0 left-0 transition-all duration-500
      bg-white/10 backdrop-blur-md border-b border-white/20 shadow-lg
      ${
        scrolled
          ? "bg-white/20 backdrop-blur-lg border-white/30"
          : "bg-white/10 backdrop-blur-md border-white/20"
      }`}
    >
      <nav className="mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div
          className={`flex items-center justify-between transition-all duration-500
          ${scrolled ? "h-16" : "h-20 sm:h-24"}`}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="w-[60px] h-[60px] rounded-full overflow-hidden bg-white flex items-center justify-center shadow-md ring-2 ring-white/30">
              <Image
                src={logo}
                alt="Global Infotech Logo"
                width={60}
                height={60}
                className="w-full h-full object-cover"
                priority
              />
            </div>

            <div className="flex flex-col leading-none">
              <h1 className="text-sm sm:text-lg lg:text-xl font-extrabold tracking-tight">
                <span className="text-white">GLOBAL </span>
                <span className="text-blue-500">INFOTECH INDIA</span>
              </h1>

              <span className="text-[9px] sm:text-[10px] text-gray-400 tracking-widest uppercase">
                Digital Excellence
              </span>
            </div>
          </Link>

          {/* Desktop Tabs */}
          <div className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 p-1 rounded-xl backdrop-blur">
            {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setActiveLink(href)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-bold transition-all
                ${
                  activeLink === href
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={14} /> {label}
              </Link>
            ))}
          </div>

          {/* Account Actions */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-xl border border-white/20 px-3 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <LogIn size={16} /> Login
            </Link>
            <Link
              href="/register"
              className="hidden lg:flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <UserPlus size={16} /> Become Reseller
            </Link>
          </div>

          {/* Mobile Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg bg-white/10 border border-white/10 text-white"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={`md:hidden fixed inset-0 z-50
        bg-slate-950
        transition-transform duration-500 ease-in-out
        ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col gap-4 p-6 pt-28">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => {
                setActiveLink(href);
                setIsOpen(false);
              }}
              className={`flex items-center gap-4 p-4 rounded-xl text-lg font-semibold transition-all
              ${
                activeLink === href
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-gray-200 hover:bg-blue-600 hover:text-white"
              }`}
            >
              <Icon size={22} /> {label}
            </Link>
          ))}

          {/* Account Actions */}
          <Link
            href="/login"
            onClick={() => setIsOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/20 p-4 font-bold text-white"
          >
            <LogIn size={18} /> Login
          </Link>
          <Link
            href="/register"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 p-4 font-bold text-white"
          >
            <UserPlus size={18} /> Become Reseller
          </Link>
          <Link
            href="/admin/login"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-center gap-2 p-3 text-sm text-gray-400"
          >
            <Zap size={16} /> Admin Login
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;