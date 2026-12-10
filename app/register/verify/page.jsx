
"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  verifyResellerOtp,
  resendResellerOtp,
} from "../../../services";

function VerifyRegistrationContent() {
  const searchParams = useSearchParams();

  // Read email directly from URL; no useEffect needed.
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);

  const [resendCooldown, setResendCooldown] = useState(0);

  // Resend OTP countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setInterval(() => {
      setResendCooldown((current) =>
        current <= 1 ? 0 : current - 1
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Verify OTP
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

      const data = await verifyResellerOtp({
        email,
        otp,
      });

      setVerified(true);
      setMessage(data.message || "Your email has been verified.");
      setOtp("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    setError("");
    setMessage("");

    if (!email) {
      setError("Email address is missing.");
      return;
    }

    if (resendCooldown > 0) return;

    try {
      setResending(true);

      const data = await resendResellerOtp({ email });

      setMessage(
        data.message || "If your account is unverified, a new OTP has been sent."
      );

      setOtp("");
      setResendCooldown(60);
    } catch (err) {
      const status = err.response?.status;
      const errorMessage =
        err.response?.data?.message || "Unable to resend OTP.";

      setError(errorMessage);

      // Backend enforces a 60-second resend gap.
      if (status === 429) {
        setResendCooldown(60);
      }
    } finally {
      setResending(false);
    }
  };

  // Verified success screen
  if (verified) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-dark-surface px-4 text-dark-on-surface">
        <section className="w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
            ✓
          </div>

          <h1 className="mb-3 font-headline text-2xl font-bold text-emerald-700">
            Email Verified!
          </h1>

          <p className="mb-6 text-sm text-dark-on-surface-variant">
            {message}
          </p>

          <div className="rounded-xl border border-dark-primary/20 bg-blue-50 p-4 text-sm font-medium text-dark-primary">
            Your reseller account is now active. You can log in immediately and access your dashboard.
          </div>

          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-dark-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-dark-primary-container"
          >
            Go to Login
          </Link>
        </section>
      </main>
    );
  }

  // OTP verification screen
  return (
    <main className="flex min-h-screen items-center justify-center bg-dark-surface px-4 py-16 text-dark-on-surface">
      <section className="w-full max-w-md rounded-2xl border border-dark-outline-variant bg-white p-6 shadow-xl sm:p-8">

        <div className="mb-5 text-center">
          <div className="mb-4 text-4xl">✉️</div>

          <h1 className="font-headline text-2xl font-bold text-dark-on-surface">
            Verify Your Email
          </h1>

          <p className="mt-3 text-sm text-dark-on-surface-variant">
            Enter the 6-digit OTP sent to your registered email.
          </p>

          <p className="mt-2 break-all text-sm font-semibold text-dark-primary">
            {email || "Email address missing"}
          </p>
        </div>

        {!email && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            Email address is missing. Please register again.
          </div>
        )}

        <form onSubmit={handleVerify}>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
            Enter OTP
          </label>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(
                e.target.value.replace(/\D/g, "").slice(0, 6)
              )
            }
            placeholder="000000"
            className="mb-4 w-full rounded-lg border border-dark-outline-variant bg-dark-surface px-4 py-3 text-center text-xl font-bold tracking-[0.5em] text-dark-on-surface outline-none focus:border-dark-primary"
            required
          />

          {error && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !email || otp.length !== 6}
            className="w-full rounded-lg bg-gradient-to-r from-cta-red to-cta-red-hover px-4 py-3 font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="mb-3 text-sm text-dark-on-surface-variant">
            Didn&apos;t receive the OTP?
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={
              resending || !email || resendCooldown > 0
            }
            className="text-sm font-semibold text-dark-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resending
              ? "Sending..."
              : resendCooldown > 0
                ? `Resend OTP in ${resendCooldown}s`
                : "Resend OTP"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-dark-on-surface-variant">
          <Link
            href="/register"
            className="font-semibold text-dark-primary hover:underline"
          >
            Back to Registration
          </Link>
        </p>

      </section>
    </main>
  );
}

export default function VerifyRegistrationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-dark-surface text-dark-on-surface">
          Loading verification page...
        </main>
      }
    >
      <VerifyRegistrationContent />
    </Suspense>
  );
}
