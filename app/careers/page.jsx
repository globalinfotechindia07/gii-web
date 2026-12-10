"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FileUp,
  GraduationCap,
  MapPin,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { getCareerJobs, submitCareerApplication } from "@/services/careers";
import {
  StaggerGrid,
  StaggerItem,
  TypewriterHeading,
  WordReveal,
} from "../components/ScrollReveal";
import TechBackground from "../components/TechBackground";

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

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  linkedinUrl: "",
  yearsOfExperience: "",
  projectsCompleted: "",
  currentOrganization: "",
  portfolio: "",
  message: "",
};

const getJobId = (job) => String(job?._id || job?.id || "");

export default function CareersPage() {
  const [selectedDept, setSelectedDept] = useState("All");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedJob, setSelectedJob] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const result = await getCareerJobs();
        if (active && Array.isArray(result?.data)) {
          setJobs(result.data);
        }
      } catch {
        if (active) setJobs([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchJobs();
    return () => {
      active = false;
    };
  }, []);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(jobs.map((j) => j.department).filter(Boolean)));
    return ["All", ...unique];
  }, [jobs]);

  const filteredJobs =
    selectedDept === "All"
      ? jobs
      : jobs.filter((job) => job.department === selectedDept);

  const handleOpenApply = (job) => {
    setSelectedJob(job);
    setSubmitted(false);
    setSubmitError("");
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setSelectedJob(null);
    setSubmitted(false);
    setSubmitError("");
    setResumeFile(null);
    setFormData(INITIAL_FORM);
  };

  const handlePositionChange = (nextJobId) => {
    const found = jobs.find((j) => getJobId(j) === nextJobId);
    if (found) setSelectedJob(found);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    try {
      setSubmitting(true);
      setSubmitError("");

      const fd = new FormData();
      fd.append("jobId", getJobId(selectedJob));
      fd.append("position", selectedJob.title);
      fd.append("name", formData.name.trim());
      fd.append("email", formData.email.trim());
      fd.append("phone", formData.phone.trim());
      fd.append("linkedinUrl", formData.linkedinUrl.trim());
      fd.append("yearsOfExperience", formData.yearsOfExperience.trim());
      fd.append("projectsCompleted", formData.projectsCompleted.trim());
      fd.append("currentOrganization", formData.currentOrganization.trim());
      fd.append("portfolio", formData.portfolio.trim());
      fd.append("message", formData.message.trim());
      if (resumeFile) {
        fd.append("resume", resumeFile);
      }

      await submitCareerApplication(fd);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err?.message || "Failed to submit application. Please check your details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-dark-background text-dark-on-surface">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-gradient-to-b from-dark-background via-dark-surface to-dark-background py-16 text-center lg:py-20">
        <TechBackground variant="hero" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 sm:px-6 lg:px-8">
          <span className="rounded-full bg-dark-primary px-4 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-dark-on-primary shadow-md">
            Careers at GII
          </span>
          <TypewriterHeading
            as="h1"
            immediate
            speed={48}
            text="Build the Future With Us"
            highlight="Future"
            className="font-headline text-4xl font-extrabold tracking-tight text-dark-on-surface sm:text-5xl"
          />
          <WordReveal
            text="Join a passionate engineering and product team building scalable SaaS, web, mobile, and AI solutions from Nagpur for the world."
            className="max-w-2xl font-body text-base leading-relaxed text-dark-on-surface-variant sm:text-lg"
          />
        </div>
      </section>

      {/* Why Join Us */}
      <section className="bg-dark-surface py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red">
              Life at Global Infotech India
            </span>
            <TypewriterHeading
              text="Why Join Us"
              highlight="Join Us"
              className="mt-2 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
            />
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_JOIN_US.map((item, idx) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} index={idx} className="h-full">
                  <article className="h-full rounded-xl border border-dark-outline-variant bg-white p-6 shadow-md transition hover:border-dark-primary">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-dark-primary text-white">
                      <Icon size={21} />
                    </div>
                    <h3 className="font-headline text-lg font-bold text-dark-on-surface">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                      {item.description}
                    </p>
                  </article>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Open Positions */}
      <section className="border-t border-dark-outline-variant bg-dark-background py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="font-body text-xs font-bold uppercase tracking-widest text-brand-red">
                Openings
              </span>
              <TypewriterHeading
                text="Open Positions"
                highlight="Positions"
                className="mt-2 font-headline text-3xl font-bold text-dark-on-surface sm:text-4xl"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`rounded-md px-3.5 py-2 font-body text-xs font-semibold transition ${
                    selectedDept === dept
                      ? "bg-dark-primary text-white shadow-sm"
                      : "border border-dark-outline-variant bg-white text-dark-on-surface-variant hover:border-dark-primary hover:text-dark-primary"
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-xl border border-dark-outline-variant bg-dark-surface"
                />
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-xl border border-dark-outline-variant bg-dark-surface p-10 text-center">
              <p className="font-body text-sm text-dark-on-surface-variant">
                No open positions right now. Send your resume to{" "}
                <a
                  href="mailto:info@globalinfotechindia.com"
                  className="font-semibold text-dark-primary underline"
                >
                  info@globalinfotechindia.com
                </a>
                .
              </p>
            </div>
          ) : (
            <StaggerGrid className="grid gap-6 md:grid-cols-2">
              {filteredJobs.map((job, idx) => (
                <StaggerItem key={getJobId(job) || job.title} index={idx} className="h-full">
                  <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-dark-outline-variant bg-dark-surface p-6 shadow-md transition hover:border-dark-primary">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-dark-primary px-3 py-1 font-body text-[11px] font-bold uppercase text-white">
                          {job.department}
                        </span>
                        <span className="font-mono text-xs text-brand-red">
                          {job.type || "Full-time"}
                        </span>
                      </div>
                      <h3 className="mt-3 font-headline text-xl font-bold text-dark-on-surface">
                        {job.title}
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-4 font-body text-xs text-dark-on-surface-variant">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={14} className="text-dark-primary" />
                          {job.location || "Nagpur"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} className="text-dark-primary" />
                          {job.type || "Full-time"}
                        </span>
                      </div>
                      <p className="mt-3 font-body text-sm leading-relaxed text-dark-on-surface-variant">
                        {job.summary || job.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-dark-outline-variant/60 pt-4">
                      <button
                        type="button"
                        onClick={() => handleOpenApply(job)}
                        className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-cta-red to-cta-red-hover px-4 py-2 font-body text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                      >
                        <Briefcase size={15} />
                        <span>View &amp; Apply</span>
                        <ArrowRight size={14} />
                      </button>
                      <Link
                        href="/contact-section"
                        className="font-body text-xs font-semibold text-dark-primary hover:underline"
                      >
                        Ask HR
                      </Link>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* Full Description + Application Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 backdrop-blur-xs sm:p-5"
          onMouseDown={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-dark-outline-variant bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-dark-outline-variant px-5 py-4 sm:px-6">
              <div>
                <p className="font-body text-xs font-bold uppercase tracking-wider text-brand-red">
                  {selectedJob.department} · {selectedJob.location} · {selectedJob.type}
                </p>
                <h3 className="mt-1 font-headline text-xl font-bold text-dark-on-surface sm:text-2xl">
                  {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={handleCloseModal}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            {submitted ? (
              <div className="px-6 py-12 text-center">
                <CheckCircle2 size={46} className="mx-auto text-emerald-600" />
                <h4 className="mt-4 font-headline text-xl font-bold text-dark-on-surface">
                  Application Received!
                </h4>
                <p className="mx-auto mt-2 max-w-md font-body text-sm text-dark-on-surface-variant">
                  Thank you for applying for <strong>{selectedJob.title}</strong>. Our HR team has received your resume and details and will reach out soon.
                </p>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="mt-6 rounded-md bg-dark-primary px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="grid flex-1 overflow-y-auto lg:grid-cols-[0.95fr_1.25fr]">
                {/* Left Column: Full Job Description */}
                <div className="border-b border-dark-outline-variant bg-slate-50/80 p-5 sm:p-6 lg:border-b-0 lg:border-r">
                  <p className="text-xs font-bold uppercase tracking-wider text-dark-primary">
                    Role Overview
                  </p>
                  <p className="mt-2 font-body text-sm leading-relaxed text-slate-700">
                    {selectedJob.summary}
                  </p>

                  {selectedJob.description && (
                    <div className="mt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-dark-primary">
                        Full Job Description
                      </p>
                      <p className="mt-2 whitespace-pre-line font-body text-sm leading-relaxed text-slate-700">
                        {selectedJob.description}
                      </p>
                    </div>
                  )}

                  {Array.isArray(selectedJob.requirements) && selectedJob.requirements.length > 0 && (
                    <div className="mt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-dark-primary">
                        Requirements
                      </p>
                      <ul className="mt-2 space-y-2 text-sm text-slate-700">
                        {selectedJob.requirements.map((req, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-dark-primary" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right Column: Application Form */}
                <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
                  {submitError && (
                    <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {submitError}
                    </p>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Position Applying For *
                    </label>
                    <select
                      required
                      value={getJobId(selectedJob)}
                      onChange={(e) => handlePositionChange(e.target.value)}
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    >
                      {jobs.map((j) => (
                        <option key={getJobId(j)} value={getJobId(j)}>
                          {j.title} ({j.department})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Full Name *
                    </label>
                    <input
                      required
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Upload Resume (PDF / DOC / DOCX) *
                    </label>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-dark-primary/50 bg-blue-50/40 px-3.5 py-2 text-xs font-semibold text-dark-primary hover:bg-blue-50">
                        <FileUp size={15} />
                        <span>{resumeFile ? resumeFile.name : "Choose Resume from Device"}</span>
                        <input
                          type="file"
                          required={!resumeFile}
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          className="hidden"
                          onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                        />
                      </label>
                      {resumeFile && (
                        <button
                          type="button"
                          onClick={() => setResumeFile(null)}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      LinkedIn Profile URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.linkedin.com/in/your-profile"
                      value={formData.linkedinUrl}
                      onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                        Years of Experience *
                      </label>
                      <input
                        required
                        placeholder="e.g. Fresher / 2 Years"
                        value={formData.yearsOfExperience}
                        onChange={(e) =>
                          setFormData({ ...formData, yearsOfExperience: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                        Projects Completed *
                      </label>
                      <input
                        required
                        placeholder="e.g. 5"
                        value={formData.projectsCompleted}
                        onChange={(e) =>
                          setFormData({ ...formData, projectsCompleted: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Current Company / College Details *
                    </label>
                    <input
                      required
                      placeholder="Current company name or college & degree"
                      value={formData.currentOrganization}
                      onChange={(e) =>
                        setFormData({ ...formData, currentOrganization: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Portfolio / GitHub URL (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={formData.portfolio}
                      onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-dark-on-surface-variant">
                      Why do you want to join GII?
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="mt-1 w-full rounded-md border border-dark-outline-variant bg-white px-3 py-2 text-sm text-dark-on-surface outline-none focus:border-dark-primary"
                    />
                  </div>

                  <div className="flex justify-end gap-2 border-t border-dark-outline-variant pt-4">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="rounded-md border border-dark-outline-variant px-4 py-2 text-sm font-semibold text-dark-on-surface-variant hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-md bg-dark-primary px-5 py-2 text-sm font-semibold text-white hover:bg-dark-primary-container disabled:opacity-50"
                    >
                      <Building2 size={15} />
                      {submitting ? "Submitting..." : "Submit Application"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
