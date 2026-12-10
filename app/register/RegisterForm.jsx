"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Rocket, ShieldCheck } from "lucide-react";
import { apiGet, registerReseller } from "../../services";
import { useResellSelection } from "../../context/ResellSelectionContext";
import { ScrollReveal, TypewriterHeading, WordReveal } from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-dark-outline-variant bg-white px-3.5 py-2.5 text-sm text-dark-on-surface placeholder:text-slate-400 outline-none transition focus:border-dark-primary focus:ring-2 focus:ring-dark-primary/15";

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { selectedIds, isSelected, toggleProject, clearSelection } = useResellSelection();

  const projectsQuery = useQuery({
    queryKey: ["publicResellProjects", "register"],
    queryFn: () => apiGet("/public/resell-projects", { page: 1, limit: 50 }),
    retry: false,
  });
  const availableProjects = projectsQuery.data?.items || [];

  const mutation = useMutation({
    mutationFn: registerReseller,
    onSuccess: (data, variables) => {
      setError("");
      clearSelection();
      const email = data.email || variables.email;
      router.push(`/register/verify?email=${encodeURIComponent(email)}`);
    },
    onError: (err) => {
      const response = err.response?.data;
      if (response?.code === "EMAIL_NOT_VERIFIED") {
        const email = mutation.variables?.email;
        router.push(`/register/verify?email=${encodeURIComponent(email)}`);
        return;
      }
      const firstFieldError = Array.isArray(response?.errors)
        ? response.errors[0]?.message
        : null;
      setError(
        firstFieldError ||
          response?.message ||
          "Registration failed. Please check your details and try again."
      );
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const values = new FormData(event.currentTarget);
    const projectIds = [
      ...new Set(
        selectedIds
          .map((id) => Number(id))
          .filter((id) => Number.isSafeInteger(id) && id > 0)
      ),
    ];

    if (projectIds.length === 0) {
      setError("Please select at least one project below to resell.");
      return;
    }

    const details = {
      ...Object.fromEntries(values.entries()),
      selectedProjectIds: projectIds,
    };

    mutation.mutate(details);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-dark-surface py-12 text-dark-on-surface sm:py-16">
      <TechBackground variant="subtle" />

      <div className="relative z-10 mx-auto max-w-4xl px-3 sm:px-5 lg:px-6">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            <Rocket size={14} className="text-red-on-dark" />
            Reseller Program
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text="Create Your Reseller Account"
            highlight="Reseller Account"
            className="mt-4 font-headline text-3xl font-extrabold tracking-tight text-dark-on-surface sm:text-4xl"
          />
          <WordReveal
            text="Submit your details, select the SaaS projects you want to resell, and verify your email with OTP to activate your partner portal."
            className="mx-auto mt-2.5 max-w-2xl font-body text-sm leading-relaxed text-dark-on-surface-variant sm:text-base"
          />
        </div>

        <ScrollReveal direction="scale">
          <section className="rounded-2xl border border-dark-outline-variant bg-white p-5 shadow-xl sm:p-8">
            {/* Inline Project Selection */}
            <div className="mb-6 rounded-xl border border-dark-outline-variant bg-dark-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-dark-on-surface">
                    Select Projects to Resell{" "}
                    <span className="ml-1 rounded-full bg-dark-primary px-2 py-0.5 text-xs text-white">
                      {selectedIds.length} selected
                    </span>
                  </p>
                  <p className="text-xs text-dark-on-surface-variant">
                    Choose at least one product you want to offer to your clients.
                  </p>
                </div>
                <Link
                  href="/resell"
                  className="text-xs font-semibold text-dark-primary underline hover:text-brand-red"
                >
                  View full catalog
                </Link>
              </div>

              {availableProjects.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {availableProjects.map((project) => {
                    const checked = isSelected(project.id);
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => toggleProject(project.id)}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition ${
                          checked
                            ? "border-dark-primary bg-blue-50 text-dark-primary"
                            : "border-dark-outline-variant bg-white text-dark-on-surface hover:border-dark-primary/60"
                        }`}
                      >
                        <span className="truncate">{project.name}</span>
                        <span
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${
                            checked
                              ? "border-dark-primary bg-dark-primary text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {checked && <Check size={12} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Full name
                <input name="fullName" minLength={2} required placeholder="Dinesh Tawade" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Email
                <input name="email" type="email" required placeholder="you@company.com" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Mobile
                <input
                  name="mobile"
                  type="tel"
                  pattern="\+?\d{10,15}"
                  placeholder="10–15 digits"
                  required
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Company name (optional)
                <input name="companyName" placeholder="Your Agency / Company" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Password
                <div className="relative mt-1.5">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    required
                    placeholder="Min 8 chars, A-Z, 0-9, symbol"
                    className={`${inputClass} mt-0 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-dark-on-surface"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Confirm password
                <div className="relative mt-1.5">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    minLength={8}
                    required
                    placeholder="Re-enter password"
                    className={`${inputClass} mt-0 pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-dark-on-surface"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant sm:col-span-2">
                Address
                <input name="address" minLength={5} required placeholder="Street, Area, Landmark" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                City
                <input name="city" minLength={2} required placeholder="Nagpur" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                State
                <input name="state" minLength={2} required placeholder="Maharashtra" className={inputClass} />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Country
                <input
                  name="country"
                  minLength={2}
                  defaultValue="India"
                  required
                  className={inputClass}
                />
              </label>
              <label className="text-xs font-semibold uppercase tracking-wide text-dark-on-surface-variant">
                Business type
                <select name="businessType" required defaultValue="" className={inputClass}>
                  <option value="" disabled>
                    Select type
                  </option>
                  <option>Individual</option>
                  <option>Company</option>
                  <option>Agency</option>
                  <option>Freelancer</option>
                  <option>Other</option>
                </select>
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800 sm:col-span-2"
                >
                  {error}
                </p>
              )}

              <button
                disabled={mutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cta-red to-cta-red-hover px-5 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-60 sm:col-span-2"
              >
                <ShieldCheck size={17} />
                <span>{mutation.isPending ? "Sending OTP..." : "Create Reseller Account"}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-dark-on-surface-variant">
              Already registered?{" "}
              <Link className="font-semibold text-dark-primary hover:text-brand-red hover:underline" href="/login">
                Log in
              </Link>
            </p>
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
}
