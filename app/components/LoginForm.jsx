"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { login, logout } from "../../services";
import { ScrollReveal, TypewriterHeading, WordReveal } from "./ScrollReveal";
import TechBackground from "./TechBackground";

export default function LoginForm({ adminOnly = false }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(["currentUser"], user);
      if (user.role === "SUPER_ADMIN" || user.role === "ADMIN") {
        router.push(user.role === "RESELLER" ? "/reseller/dashboard" : "/admin/dashboard");
      } else if (adminOnly) {
        logout().catch(() => {});
        queryClient.removeQueries({ queryKey: ["currentUser"] });
        setError("This account does not have administrator access.");
      } else {
        router.push("/reseller/dashboard");
      }
    },
    onError: (err) =>
      setError(
        err.response?.data?.message ||
          "Unable to log in. Check the backend connection and your credentials."
      ),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const values = new FormData(event.currentTarget);
    mutation.mutate({
      email: values.get("email"),
      password: values.get("password"),
    });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dark-surface px-3 py-16 text-dark-on-surface sm:px-5">
      <TechBackground variant="subtle" />

      <div className="relative z-10 w-full max-w-md">
        <ScrollReveal direction="scale">
          <section className="rounded-2xl border border-dark-outline-variant bg-white p-6 shadow-xl sm:p-8">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-dark-outline-variant bg-white p-1 shadow-sm">
                <Image
                  src="/GII.png"
                  alt="Global Infotech India"
                  width={48}
                  height={48}
                  className="h-full w-full rounded-full object-contain"
                />
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-dark-primary px-3 py-1 font-body text-[11px] font-bold uppercase tracking-widest text-white">
                <ShieldCheck size={13} className="text-red-on-dark" />
                {adminOnly ? "Staff Portal" : "Global Infotech India"}
              </span>

              <TypewriterHeading
                as="h1"
                immediate
                speed={48}
                text={adminOnly ? "Admin Login" : "Welcome Back"}
                highlight={adminOnly ? "Login" : "Back"}
                className="mt-3 font-headline text-3xl font-extrabold tracking-tight text-dark-on-surface"
              />

              <WordReveal
                text="Sign in with your account credentials to access your workspace."
                className="mt-1.5 font-body text-sm text-dark-on-surface-variant"
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  placeholder="you@company.com"
                  className="mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 text-sm text-dark-on-surface placeholder:text-slate-400 outline-none transition focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/15"
                />
              </label>

              <label className="block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Password
                <div className="relative mt-1.5">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-dark-outline-variant bg-white px-4 py-2.5 pr-11 text-sm text-dark-on-surface placeholder:text-slate-400 outline-none transition focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-dark-on-surface"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800"
                >
                  {error}
                </p>
              )}

              <button
                disabled={mutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cta-red to-cta-red-hover px-4 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
              >
                <LogIn size={16} />
                <span>{mutation.isPending ? "Signing in..." : "Sign in"}</span>
              </button>
            </form>

            {!adminOnly && (
              <p className="mt-6 border-t border-dark-outline-variant/60 pt-4 text-center text-sm text-dark-on-surface-variant">
                New reseller?{" "}
                <Link
                  className="font-semibold text-dark-primary hover:text-brand-red hover:underline"
                  href="/register"
                >
                  Create an account
                </Link>
              </p>
            )}
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
}
