"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function ResellerAuthContent() {
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified") === "1";

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-40 text-white">
      <section className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
        <p className={`mb-4 text-sm font-bold uppercase tracking-[0.2em] ${verified ? "text-green-400" : "text-amber-400"}`}>
          {verified ? "Email verified" : "Verification link expired"}
        </p>
        <h1 className="mb-3 text-2xl font-bold">{verified ? "Application submitted" : "Could not verify email"}</h1>
        <p className="mb-7 text-slate-400">
          {verified
            ? "Your email is verified. Your reseller application is now waiting for admin approval. You can sign in after your account is approved."
            : "This verification link is invalid or has expired. Please request a new link or contact support."}
        </p>
        <Link href="/login" className="inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500">Go to login</Link>
      </section>
    </main>
  );
}
