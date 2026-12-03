"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { registerReseller } from "../../services";

const inputClass = "mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-white outline-none focus:border-blue-400";

export default function RegisterForm() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: registerReseller,
    onSuccess: (data) => { setError(""); setResult(data); },
    onError: (err) => setError(err.response?.data?.message || "Registration failed. Check the backend connection and form details."),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const details = Object.fromEntries(values.entries());
    mutation.mutate(details, { onSuccess: () => form.reset() });
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-32 text-white">
      <section className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-slate-900 p-8 shadow-2xl">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-blue-400">Reseller program</p>
        <h1 className="mb-2 text-3xl font-bold">Create your account</h1>
        <p className="mb-7 text-sm text-slate-400">Submit your details. You’ll verify your email and the admin team will review your application.</p>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-300">Full name<input name="fullName" minLength={2} required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Email<input name="email" type="email" required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Mobile<input name="mobile" type="tel" pattern="\+?\d{10,15}" placeholder="10–15 digits" required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Company name (optional)<input name="companyName" className={inputClass} /></label>
          <label className="text-sm text-slate-300">Password<input name="password" type="password" minLength={8} required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Confirm password<input name="confirmPassword" type="password" minLength={8} required className={inputClass} /></label>
          <label className="text-sm text-slate-300 sm:col-span-2">Address<input name="address" minLength={5} required className={inputClass} /></label>
          <label className="text-sm text-slate-300">City<input name="city" minLength={2} required className={inputClass} /></label>
          <label className="text-sm text-slate-300">State<input name="state" minLength={2} required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Country<input name="country" minLength={2} defaultValue="India" required className={inputClass} /></label>
          <label className="text-sm text-slate-300">Business type
            <select name="businessType" required defaultValue="" className={inputClass}>
              <option value="" disabled>Select type</option>
              <option>Individual</option><option>Company</option><option>Agency</option><option>Freelancer</option><option>Other</option>
            </select>
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-300 sm:col-span-2">{error}</p>}
          {result && <div role="status" className="rounded-lg bg-green-950/60 p-4 text-sm text-green-200 sm:col-span-2">
            <p>{result.message}</p>
            {result.devVerifyLink && <p className="mt-2">Local development email verification: <a className="break-all underline" href={result.devVerifyLink}>Verify your email</a></p>}
          </div>}
          <button disabled={mutation.isPending} className="rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:opacity-60 sm:col-span-2">
            {mutation.isPending ? "Submitting..." : "Create reseller account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">Already registered? <Link className="text-blue-400 hover:underline" href="/login">Log in</Link></p>
      </section>
    </main>
  );
}
