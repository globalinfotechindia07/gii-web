
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  verifyResellerOtp,
  resendResellerOtp,
} from "../../../services";

export default function VerifyRegistrationPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") || "");
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const data = await verifyResellerOtp({ email, otp });

      setVerified(true);
      setMessage(data.message);
      setOtp("");
    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");

    try {
      setResending(true);

      const data = await resendResellerOtp({ email });

      setMessage(data.message || "A new OTP has been sent.");

      // Development testing only.
      if (data.devOtp) {
        setDevOtp(String(data.devOtp));
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to resend OTP."
      );
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
        <section className="w-full max-w-md rounded-2xl border border-green-500/20 bg-slate-900 p-8 text-center shadow-xl">
          <div className="mb-4 text-5xl">✓</div>

          <h1 className="mb-3 text-2xl font-bold text-green-400">
            Email Verified!
          </h1>

          <p className="mb-6 text-sm text-slate-300">
            {message}
          </p>

          <div className="rounded-xl bg-blue-950/40 p-4 text-sm text-blue-200">
            Your reseller application is awaiting Super Admin
            approval. You will be able to log in after approval.
          </div>

          <Link
            href="/reseller/auth"
            className="mt-6 inline-block text-sm text-blue-400 hover:underline"
          >
            Go to Login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="mb-5 text-center">
          <div className="mb-4 text-4xl">✉️</div>

          <h1 className="text-2xl font-bold">
            Verify Your Email
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Enter the 6-digit OTP sent to your registered email.
          </p>

          <p className="mt-2 break-all text-sm font-semibold text-blue-400">
            {email || "Loading email..."}
          </p>
        </div>

        <form onSubmit={handleVerify}>
          <label className="mb-2 block text-sm text-slate-300">
            Enter OTP
          </label>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder="Enter 6-digit OTP"
            className="mb-4 w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-center text-xl tracking-[0.5em] text-white outline-none focus:border-blue-400"
            required
          />

          {error && (
            <p className="mb-4 rounded-lg bg-red-950/60 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {message && (
            <p className="mb-4 rounded-lg bg-green-950/60 p-3 text-sm text-green-300">
              {message}
            </p>
          )}

          {devOtp && (
            <p className="mb-4 rounded-lg bg-yellow-950/50 p-3 text-sm text-yellow-300">
              Development OTP: {devOtp}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !email}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="mb-3 text-sm text-slate-400">
            Didn&apos;t receive the OTP?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || !email}
            className="text-sm font-semibold text-blue-400 hover:underline disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend OTP"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          <Link href="/register" className="text-blue-400 hover:underline">
            Back to Registration
          </Link>
        </p>
      </section>
    </main>
  );
}
