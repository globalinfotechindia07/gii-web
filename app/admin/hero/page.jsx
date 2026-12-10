"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { getHeroContent, updateHeroContent } from "../../../services";
import {
  ErrorText,
  Field,
  Loading,
  PageHeading,
  Panel,
  buttonClass,
  dangerButtonClass,
  inputClass,
  secondaryButtonClass,
} from "../../components/portal/ui";

const emptySlide = {
  badge: "New Hero Slide",
  titlePrefix: "Building",
  titleHighlight: "Modern",
  titleSuffix: "Digital Solutions",
  description: "Describe your offering, target audience, and value proposition here.",
  primaryCta: { label: "Explore More", href: "/services" },
  secondaryCta: { label: "Contact Us", href: "/contact-section" },
};

function HeroEditorForm({ initialData }) {
  const queryClient = useQueryClient();
  const [slides, setSlides] = useState(initialData?.slides || [emptySlide]);
  const [metrics, setMetrics] = useState(initialData?.metrics || []);
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => updateHeroContent({ slides, metrics }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData(["heroContent"], {
        slides: data.slides,
        metrics: data.metrics,
      });
      queryClient.invalidateQueries({ queryKey: ["heroContent"] });
    },
    onError: setError,
  });

  const updateSlide = (idx, patch) => {
    setSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const updateSlideCta = (idx, key, patch) => {
    setSlides((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [key]: { ...s[key], ...patch } } : s))
    );
  };

  const updateMetric = (idx, patch) => {
    setMetrics((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    saveMutation.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorText error={error} />}

      {/* Slides Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Hero Carousel Slides</h2>
            <p className="text-xs text-slate-500">
              Manage headlines, badges, descriptions, and CTA buttons shown on the landing page.
            </p>
          </div>
          {slides.length < 8 && (
            <button
              type="button"
              onClick={() => setSlides((prev) => [...prev, { ...emptySlide }])}
              className={secondaryButtonClass}
            >
              <span className="inline-flex items-center gap-1.5">
                <Plus size={15} /> Add Slide
              </span>
            </button>
          )}
        </div>

        {slides.map((slide, idx) => (
          <Panel key={idx} className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <Sparkles size={15} />
                </span>
                <span className="text-sm font-bold text-slate-900">Slide #{idx + 1}</span>
              </div>
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSlides((prev) => prev.filter((_, i) => i !== idx))}
                  className={dangerButtonClass}
                >
                  <span className="inline-flex items-center gap-1">
                    <Trash2 size={14} /> Remove
                  </span>
                </button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Top Badge">
                <input
                  required
                  value={slide.badge}
                  onChange={(e) => updateSlide(idx, { badge: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Title Highlight (Red Accent)">
                <input
                  required
                  value={slide.titleHighlight}
                  onChange={(e) => updateSlide(idx, { titleHighlight: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Title Prefix">
                <input
                  value={slide.titlePrefix}
                  onChange={(e) => updateSlide(idx, { titlePrefix: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Title Suffix">
                <input
                  value={slide.titleSuffix}
                  onChange={(e) => updateSlide(idx, { titleSuffix: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Description">
              <textarea
                required
                minLength={10}
                rows={3}
                value={slide.description}
                onChange={(e) => updateSlide(idx, { description: e.target.value })}
                className={inputClass}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Primary Button Text">
                <input
                  required
                  value={slide.primaryCta?.label || ""}
                  onChange={(e) => updateSlideCta(idx, "primaryCta", { label: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Primary Button Link">
                <input
                  required
                  value={slide.primaryCta?.href || ""}
                  onChange={(e) => updateSlideCta(idx, "primaryCta", { href: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Secondary Button Text">
                <input
                  required
                  value={slide.secondaryCta?.label || ""}
                  onChange={(e) => updateSlideCta(idx, "secondaryCta", { label: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Secondary Button Link">
                <input
                  required
                  value={slide.secondaryCta?.href || ""}
                  onChange={(e) => updateSlideCta(idx, "secondaryCta", { href: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>
          </Panel>
        ))}
      </div>

      {/* Metrics Bar */}
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Hero Metrics Bar</h2>
            <p className="text-xs text-slate-500">
              Stats displayed inside the navy bar below the hero carousel.
            </p>
          </div>
          {metrics.length < 6 && (
            <button
              type="button"
              onClick={() =>
                setMetrics((prev) => [...prev, { value: "100%", label: "Client Satisfaction", highlight: false }])
              }
              className={secondaryButtonClass}
            >
              <span className="inline-flex items-center gap-1.5">
                <Plus size={15} /> Add Metric
              </span>
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {metrics.map((m, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Metric #{idx + 1}
                </span>
                {metrics.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMetrics((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Value (e.g. 150+)">
                  <input
                    required
                    value={m.value}
                    onChange={(e) => updateMetric(idx, { value: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Label">
                  <input
                    required
                    value={m.label}
                    onChange={(e) => updateMetric(idx, { label: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(m.highlight)}
                  onChange={(e) => updateMetric(idx, { highlight: e.target.checked })}
                  className="h-4 w-4 accent-blue-600"
                />
                Highlight value in brand red accent
              </label>
            </div>
          ))}
        </div>
      </Panel>

      <div className="flex justify-end">
        <button type="submit" disabled={saveMutation.isPending} className={buttonClass}>
          <span className="inline-flex items-center gap-2">
            <Save size={16} />
            {saveMutation.isPending ? "Saving Hero..." : "Save Hero Section"}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminHeroPage() {
  const query = useQuery({
    queryKey: ["heroContent"],
    queryFn: getHeroContent,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading
        eyebrow="Landing Page"
        title="Hero Section"
        description="Dynamically manage the hero carousel slides, headlines, CTAs, and metrics bar shown on the homepage."
      />
      {query.isPending ? (
        <Loading label="Loading hero settings..." />
      ) : query.isError ? (
        <ErrorText error={query.error} />
      ) : (
        <HeroEditorForm initialData={query.data} />
      )}
    </div>
  );
}
