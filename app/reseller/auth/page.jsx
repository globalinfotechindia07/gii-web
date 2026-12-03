import { Suspense } from "react";
import ResellerAuthContent from "./ResellerAuthContent";

export default function ResellerAuthNotice() {
  return (
    <Suspense fallback={<ResellerAuthFallback />}>
      <ResellerAuthContent />
    </Suspense>
  );
}

function ResellerAuthFallback() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-40 text-white">
      <section className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-amber-400">Checking verification</p>
        <h1 className="mb-3 text-2xl font-bold">Please wait</h1>
        <p className="text-slate-400">We are checking your email verification status.</p>
      </section>
    </main>
  );
}
