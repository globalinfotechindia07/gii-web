"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { registerReseller } from "../../services";
import { useResellSelection } from "../../context/ResellSelectionContext";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-white outline-none focus:border-blue-400";

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { selectedIds, clearSelection } = useResellSelection();

  const mutation = useMutation({
  mutationFn: registerReseller,

  onSuccess: (data, variables) => {
    setError("");
    clearSelection();

    const email = data.email || variables.email;

    router.push(
      `/register/verify?email=${encodeURIComponent(email)}`
    );
  },

  onError: (err) => {
  const response = err.response?.data;

  if (response?.code === "EMAIL_NOT_VERIFIED") {
    const email = mutation.variables?.email;

    router.push(
      `/register/verify?email=${encodeURIComponent(email)}`
    );

    return;
  }

  setError(
    response?.message || "Registration failed. Please try again."
  );
  },
  });

  

const handleSubmit = (event) => {
  event.preventDefault();
  setError("");

  const values = new FormData(event.currentTarget);

  // Context se selected project IDs
  const projectIds = [...new Set(
    selectedIds
      .map((id) => Number(id))
      .filter((id) => Number.isSafeInteger(id) && id > 0)
  )];

  console.log("Selected IDs from context:", selectedIds);
  console.log("Valid project IDs:", projectIds);

  if (projectIds.length === 0) {
    setError(
      "Please select at least one project from the Resell page."
    );
    return;
  }

  const details = {
    ...Object.fromEntries(values.entries()),
    selectedProjectIds: projectIds,
  };

  mutation.mutate(details);
};


  return (
    <main className="min-h-screen bg-slate-950 px-4 py-24 text-white sm:py-32">
      <section className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-slate-900 p-5 shadow-2xl sm:p-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-blue-400">
          Reseller program
        </p>
        <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Create your account</h1>
        <p className="mb-5 text-sm text-slate-400">
          Submit your details. You’ll verify your email and the admin team will review your application.
        </p>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-500/25 bg-blue-950/25 px-4 py-3 text-sm">
          <span className="text-slate-200">
            Selected projects to resell:{" "}
            <strong className="text-blue-300">{selectedIds.length}</strong>
          </span>
          <Link href="/resell" className="text-xs font-semibold text-blue-300 underline">
            {selectedIds.length ? "Change / Add more projects" : "Select projects"}
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-300">
            Full name
            <input name="fullName" minLength={2} required className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Email
            <input name="email" type="email" required className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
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
          <label className="text-sm text-slate-300">
            Company name (optional)
            <input name="companyName" className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Password
            <div className="relative mt-1">
              <input name="password" type={showPassword ? "text" : "password"} minLength={8} required className={`${inputClass} mt-0 pr-10`} />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          <label className="text-sm text-slate-300">
            Confirm password
            <div className="relative mt-1">
              <input
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                minLength={8}
                required
                className={`${inputClass} mt-0 pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>
          <label className="text-sm text-slate-300 sm:col-span-2">
            Address
            <input name="address" minLength={5} required className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
            City
            <input name="city" minLength={2} required className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
            State
            <input name="state" minLength={2} required className={inputClass} />
          </label>
          <label className="text-sm text-slate-300">
            Country
            <input
              name="country"
              minLength={2}
              defaultValue="India"
              required
              className={inputClass}
            />
          </label>
          <label className="text-sm text-slate-300">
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
              className="rounded-lg bg-red-950/60 p-3 text-sm text-red-300 sm:col-span-2"
            >
              {error}
            </p>
          )}

          <button
            disabled={mutation.isPending}
            className="rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-500 disabled:opacity-60 sm:col-span-2"
          >
            {mutation.isPending ? "Submitting..." : "Create reseller account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Already registered?{" "}
          <Link className="text-blue-400 hover:underline" href="/reseller/auth">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}