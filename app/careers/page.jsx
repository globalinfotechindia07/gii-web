
"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Briefcase,
  MapPin,
  Clock,
  ArrowRight,
  GraduationCap,
  Users,
  TrendingUp,
  Sparkles,
  X,
  CheckCircle2,
  Building2,
} from "lucide-react";

import {
  getCareerJobs,
  submitCareerApplication,
} from "@/services/careers";

// WHY JOIN US DATA
const WHY_JOIN_US = [
  {
    title: "Learning opportunities",
    description:
      "Hands-on mentorship, workshops, and exposure to modern tools, cloud workflows, and real client systems.",
    icon: GraduationCap,
  },
  {
    title: "Collaborative environment",
    description:
      "Open communication, supportive teammates, and cross-functional teamwork where every idea is heard.",
    icon: Users,
  },
  {
    title: "Career growth",
    description:
      "Clear progression paths, ownership from day one, and opportunities to grow into leadership roles.",
    icon: TrendingUp,
  },
  {
    title: "Innovative projects",
    description:
      "Solve meaningful business and automation challenges across diverse industries with Global Infotech India.",
    icon: Sparkles,
  },
];

// REVEAL ON SCROLL
function RevealOnScroll({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${visible
        ? "opacity-100 translate-y-0"
        : "opacity-0 translate-y-7"
        } ${className}`}
    >
      {children}
    </div>
  );
}

export default function CareersPage() {
  const [selectedDept, setSelectedDept] = useState("All");

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobError, setJobError] = useState("");

  const [selectedJob, setSelectedJob] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    portfolio: "",
    message: "",
  });

  const departments = [
    "All",
    "Engineering",
    "Design",
    "Operations & BPO",
    "Growth & Sales",
  ];

  // FETCH CAREER JOBS FROM BACKEND
  useEffect(() => {
    let active = true;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setJobError("");

        const result = await getCareerJobs();

        if (active) {
          setJobs(result.data || []);
        }
      } catch (error) {
        if (active) {
          setJobError(
            error.message || "Unable to load open positions."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchJobs();

    return () => {
      active = false;
    };
  }, []);

  // FILTER JOBS BY DEPARTMENT
  const filteredJobs =
    selectedDept === "All"
      ? jobs
      : jobs.filter(
        (job) => job.department === selectedDept
      );

  // OPEN APPLICATION MODAL
  const handleOpenApply = (job) => {
    setSelectedJob(job);
    setSubmitted(false);
    setSubmitError("");
  };

  // CLOSE APPLICATION MODAL
  const handleCloseModal = () => {
    if (submitting) return;

    setSelectedJob(null);
    setSubmitted(false);
    setSubmitError("");

    setFormData({
      name: "",
      email: "",
      phone: "",
      portfolio: "",
      message: "",
    });
  };

  // SUBMIT APPLICATION TO BACKEND
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedJob?._id) {
      setSubmitError("Invalid job selection.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const result = await submitCareerApplication({
        jobId: selectedJob._id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        portfolio: formData.portfolio,
        message: formData.message,
      });

      if (result?.success) {
        setSubmitted(true);
      } else {
        setSubmitError(
          result?.message ||
          "Application submission failed. Please try again."
        );
      }
    } catch (error) {
      setSubmitError(
        error.message || "Application submission failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white overflow-x-hidden pt-24 sm:pt-28">

      {/* CUSTOM ANIMATIONS */}
      <style jsx global>{`
        @keyframes heroFadeUp {
          0% {
            opacity: 0;
            transform: translateY(22px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes floatSlow {
          0%,
          100% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-14px) scale(1.03);
          }
        }

        .animate-hero-1 {
          animation: heroFadeUp 0.75s cubic-bezier(0.16, 1, 0.3, 1)
            forwards;
        }

        .animate-hero-2 {
          opacity: 0;
          animation: heroFadeUp 0.85s cubic-bezier(0.16, 1, 0.3, 1)
            0.14s forwards;
        }

        .animate-hero-3 {
          opacity: 0;
          animation: heroFadeUp 0.85s cubic-bezier(0.16, 1, 0.3, 1)
            0.28s forwards;
        }

        .animate-float-slow {
          animation: floatSlow 8s ease-in-out infinite;
        }
      `}</style>

      {/* 1. HERO SECTION */}
      <section className="relative py-16 sm:py-24 lg:py-28 border-b border-white/10">

        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[380px] w-[720px] max-w-[95vw] rounded-full bg-blue-600/20 blur-3xl animate-float-slow" />

        <div className="pointer-events-none absolute bottom-0 right-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative mx-auto w-full max-w-[1440px] xl:max-w-[1536px] px-4 sm:px-8 lg:px-12 xl:px-16">

          <div className="max-w-4xl">

            <div className="animate-hero-1 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs sm:text-sm font-semibold text-blue-400 backdrop-blur">
              <Sparkles size={15} />
              <span>Join Our Team</span>
            </div>

            <h1 className="animate-hero-2 mt-6 text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-extrabold tracking-tight leading-[1.08]">
              Build your career with{" "}
              <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                GII
              </span>
            </h1>

            <p className="animate-hero-2 mt-6 max-w-2xl text-base sm:text-lg lg:text-xl text-gray-300 leading-relaxed">
              At Global Infotech India, we bring together problem
              solvers, builders, and operators to deliver reliable
              technology, automation, and digital excellence.
            </p>

            <div className="animate-hero-3 mt-9 flex flex-wrap items-center gap-4">

              <a
                href="#open-positions"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-blue-600 px-6 py-3.5 sm:px-7 sm:py-4 text-sm sm:text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-300 hover:bg-blue-500 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Explore opportunities</span>
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>

              <a
                href="#why-join-us"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 sm:px-7 sm:py-4 text-sm sm:text-base font-semibold text-gray-200 backdrop-blur transition-all duration-300 hover:border-white/30 hover:bg-white/10"
              >
                <span>Why join GII</span>
              </a>

            </div>
          </div>
        </div>
      </section>

      {/* 2. OPEN POSITIONS SECTION */}
      <section
        id="open-positions"
        className="py-16 sm:py-24 lg:py-28 border-b border-white/10"
      >
        <div className="mx-auto w-full max-w-[1440px] xl:max-w-[1536px] px-4 sm:px-8 lg:px-12 xl:px-16">

          <RevealOnScroll className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10 sm:mb-12">

            <div>
              <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-blue-400">
                Open Roles
              </span>

              <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Open Positions
              </h2>

              <p className="mt-3 max-w-2xl text-sm sm:text-base text-gray-400">
                Explore current openings across engineering,
                design, operations, and growth.
              </p>
            </div>

            {/* DEPARTMENT FILTERS */}
            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => {
                const active = selectedDept === dept;

                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 ${active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                      : "border border-white/10 bg-white/5 text-gray-300 hover:border-white/25 hover:bg-white/10 hover:text-white"
                      }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>

          </RevealOnScroll>

          {/* LOADING */}
          {loading && (
            <p className="py-10 text-center text-gray-400">
              Loading open positions...
            </p>
          )}

          {/* API ERROR */}
          {jobError && !loading && (
            <p
              className="py-10 text-center text-red-400"
              role="alert"
            >
              {jobError}
            </p>
          )}

          {/* EMPTY JOBS */}
          {!loading &&
            !jobError &&
            filteredJobs.length === 0 && (
              <p className="py-10 text-center text-gray-400">
                No open positions available.
              </p>
            )}

          {/* JOB CARDS */}
          {!loading && !jobError && filteredJobs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">

              {filteredJobs.map((job, index) => (
                <RevealOnScroll
                  key={job._id}
                  delay={index * 70}
                >
                  <article className="group h-full flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-500/40 hover:bg-white/[0.07] hover:shadow-xl hover:shadow-blue-950/30">

                    <div>
                      <div className="flex items-start justify-between gap-3">

                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600/15 border border-blue-500/25 px-3 py-1 text-xs font-semibold text-blue-300">
                          <Building2 size={13} />
                          {job.department}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-3 py-1 text-xs font-medium text-gray-300">
                          <Clock size={13} />
                          {job.type}
                        </span>

                      </div>

                      <h3 className="mt-5 text-xl sm:text-2xl font-bold text-white group-hover:text-blue-300 transition-colors">
                        {job.title}
                      </h3>

                      <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                        {job.summary}
                      </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">

                      <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-300">

                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase
                            size={15}
                            className="text-blue-400"
                          />
                          {job.department}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            size={15}
                            className="text-blue-400"
                          />
                          {job.location}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock
                            size={15}
                            className="text-blue-400"
                          />
                          {job.type}
                        </span>

                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenApply(job)}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition-all duration-200 hover:bg-blue-500 hover:shadow-md hover:shadow-blue-600/30 cursor-pointer"
                      >
                        <span>Apply Now</span>
                        <ArrowRight size={15} />
                      </button>

                    </div>
                  </article>
                </RevealOnScroll>
              ))}

            </div>
          )}

        </div>
      </section>

      {/* 3. WHY JOIN US SECTION */}
      <section
        id="why-join-us"
        className="py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto w-full max-w-[1440px] xl:max-w-[1536px] px-4 sm:px-8 lg:px-12 xl:px-16">

          <RevealOnScroll className="max-w-3xl mb-12 sm:mb-14">

            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-blue-400">
              Culture & Benefits
            </span>

            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Why Join Us
            </h2>

            <p className="mt-3 text-sm sm:text-base lg:text-lg text-gray-400">
              We build an environment where talented people can
              learn fast, collaborate openly, and grow long-term
              careers.
            </p>

          </RevealOnScroll>

          {/* BENEFIT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">

            {WHY_JOIN_US.map((item, idx) => {
              const Icon = item.icon;

              return (
                <RevealOnScroll
                  key={item.title}
                  delay={idx * 80}
                >
                  <div className="group h-full rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 sm:p-7 backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-500/40">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-400 transition-transform duration-300 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={22} />
                    </div>

                    <h3 className="mt-6 text-lg sm:text-xl font-bold text-white">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm text-gray-400 leading-relaxed">
                      {item.description}
                    </p>

                  </div>
                </RevealOnScroll>
              );
            })}

          </div>

          {/* BOTTOM CTA */}
          <RevealOnScroll
            delay={150}
            className="mt-14 lg:mt-16"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-2xl border border-blue-500/25 bg-blue-600/10 p-6 sm:p-8 lg:p-10 backdrop-blur-md">

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Don’t see a role that matches right now?
                </h3>

                <p className="mt-1.5 text-sm sm:text-base text-gray-300">
                  Reach out to Global Infotech India and share
                  how you can add value.
                </p>
              </div>

              <Link
                href="/connect"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500 shrink-0"
              >
                <span>Get in Touch</span>
                <ArrowRight size={16} />
              </Link>

            </div>
          </RevealOnScroll>

        </div>
      </section>

      {/* 4. APPLY NOW MODAL */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
        >
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/15 bg-slate-900 p-6 sm:p-8 text-white shadow-2xl">

            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={handleCloseModal}
              disabled={submitting}
              aria-label="Close application modal"
              className="absolute right-4 top-4 rounded-lg border border-white/10 bg-white/5 p-2 text-gray-300 transition hover:bg-white/10 hover:text-white cursor-pointer disabled:opacity-50"
            >
              <X size={18} />
            </button>

            {/* SUCCESS MESSAGE */}
            {submitted ? (
              <div className="py-6 text-center">

                <CheckCircle2 className="mx-auto h-14 w-14 text-blue-400" />

                <h3 className="mt-4 text-2xl font-bold">
                  Application Submitted
                </h3>

                <p className="mt-2 text-sm text-gray-300">
                  Thank you,{" "}
                  <span className="font-semibold text-white">
                    {formData.name || "Applicant"}
                  </span>
                  . Your interest for{" "}
                  <span className="font-semibold text-blue-400">
                    {selectedJob.title}
                  </span>{" "}
                  has been noted.
                </p>

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 cursor-pointer"
                >
                  Done
                </button>

              </div>
            ) : (
              <>
                {/* JOB INFORMATION */}
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                  {selectedJob.department} • {selectedJob.type}
                </span>

                <h3
                  id="apply-modal-title"
                  className="mt-1 text-xl sm:text-2xl font-bold"
                >
                  Apply for {selectedJob.title}
                </h3>

                <p className="mt-1 text-xs sm:text-sm text-gray-400">
                  Location: {selectedJob.location}
                </p>

                {/* APPLICATION FORM */}
                <form
                  onSubmit={handleSubmit}
                  className="mt-5 space-y-4"
                >

                  {/* FULL NAME */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      Full Name *
                    </label>

                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name: e.target.value,
                        })
                      }
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* EMAIL AND PHONE */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Email Address *
                      </label>

                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            email: e.target.value,
                          })
                        }
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                        Phone Number *
                      </label>

                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            phone: e.target.value,
                          })
                        }
                        placeholder="+91 98765 43210"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                  </div>

                  {/* PORTFOLIO */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      Portfolio / LinkedIn / Resume Link
                    </label>

                    <input
                      type="url"
                      value={formData.portfolio}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          portfolio: e.target.value,
                        })
                      }
                      placeholder="https://linkedin.com/in/your-profile"
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* SHORT NOTE */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-300 mb-1.5">
                      Short Note
                    </label>

                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          message: e.target.value,
                        })
                      }
                      placeholder="Tell us briefly about your experience..."
                      className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* SUBMISSION ERROR */}
                  {submitError && (
                    <p
                      className="text-sm text-red-400"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  )}

                  {/* FORM BUTTONS */}
                  <div className="pt-2 flex items-center justify-end gap-3">

                    <button
                      type="button"
                      onClick={handleCloseModal}
                      disabled={submitting}
                      className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:bg-white/10 cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 cursor-pointer disabled:opacity-50"
                    >
                      {submitting
                        ? "Submitting..."
                        : "Submit Application"}
                    </button>

                  </div>

                </form>
              </>
            )}

          </div>
        </div>
      )}

    </main>
  );
}
