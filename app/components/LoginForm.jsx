"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { login, logout } from "../../services";

export default function LoginForm({ adminOnly = false }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(["currentUser"], user);
      if (user.role === "SUPER_ADMIN" || user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else if (adminOnly) {
        logout().catch(() => {});
        queryClient.removeQueries({ queryKey: ["currentUser"] });
        setError("This account does not have administrator access.");
      } else {
        setError("Login successful. The reseller portal is not available in this frontend yet.");
      }
    },
    onError: (err) => setError(err.response?.data?.message || "Unable to log in. Check the backend connection and your credentials."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const values = new FormData(event.currentTarget);
    mutation.mutate({ email: values.get("email"), password: values.get("password") });
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-32 text-white">
      <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-blue-400">Global Infotech India</p>
        <h1 className="mb-2 text-3xl font-bold">{adminOnly ? "Admin login" : "Welcome back"}</h1>
        <p className="mb-7 text-sm text-slate-400">Sign in with your account credentials.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm text-slate-300">Email
            <input name="email" type="email" autoComplete="username" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-400" />
          </label>
          <label className="block text-sm text-slate-300">Password
            <input name="password" type="password" autoComplete="current-password" required className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-blue-400" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-300">{error}</p>}
          <button disabled={mutation.isPending} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:opacity-60">
            {mutation.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>
        {!adminOnly && <p className="mt-6 text-center text-sm text-slate-400">New reseller? <Link className="text-blue-400 hover:underline" href="/register">Create an account</Link></p>}
      </section>
    </main>
  );
}



