"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Star, Trash2 } from "lucide-react";
import { getTestimonials, updateTestimonials } from "../../../services";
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

const emptyItem = {
  name: "",
  role: "",
  rating: 5,
  quote: "",
};

function TestimonialsEditorForm({ initialItems }) {
  const queryClient = useQueryClient();
  const [items, setItems] = useState(initialItems?.length ? initialItems : [emptyItem]);
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => updateTestimonials({ items }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData(["testimonialsContent"], { items: data.items });
      queryClient.invalidateQueries({ queryKey: ["testimonialsContent"] });
    },
    onError: setError,
  });

  const updateItem = (idx, patch) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    saveMutation.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <ErrorText error={error} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Partner Testimonials ({items.length})</h2>
          <p className="text-xs text-slate-500">
            Displayed in the &ldquo;What Our Partners Say&rdquo; carousel on the homepage.
          </p>
        </div>
        {items.length < 20 && (
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { ...emptyItem }])}
            className={secondaryButtonClass}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus size={15} /> Add Testimonial
            </span>
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((item, idx) => (
          <Panel key={idx} className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-amber-50 text-amber-600">
                  <Star size={15} fill="currentColor" />
                </span>
                <span className="text-sm font-bold text-slate-900">Testimonial #{idx + 1}</span>
              </div>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className={dangerButtonClass}
                >
                  <span className="inline-flex items-center gap-1">
                    <Trash2 size={14} /> Remove
                  </span>
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Partner Name">
                <input
                  required
                  minLength={2}
                  placeholder="Dr. Ananya Deshmukh"
                  value={item.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Designation / Company">
                <input
                  required
                  minLength={2}
                  placeholder="Director, SmileCraft Chains"
                  value={item.role}
                  onChange={(e) => updateItem(idx, { role: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Star Rating">
              <select
                value={item.rating ?? 5}
                onChange={(e) => updateItem(idx, { rating: Number(e.target.value) })}
                className={inputClass}
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
                <option value={2}>2 Stars</option>
                <option value={1}>1 Star</option>
              </select>
            </Field>

            <Field label="Quote">
              <textarea
                required
                minLength={10}
                rows={3}
                placeholder="Write partner feedback..."
                value={item.quote}
                onChange={(e) => updateItem(idx, { quote: e.target.value })}
                className={inputClass}
              />
            </Field>
          </Panel>
        ))}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saveMutation.isPending} className={buttonClass}>
          <span className="inline-flex items-center gap-2">
            <Save size={16} />
            {saveMutation.isPending ? "Saving Testimonials..." : "Save Testimonials"}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminTestimonialsPage() {
  const query = useQuery({
    queryKey: ["testimonialsContent"],
    queryFn: getTestimonials,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading
        eyebrow="Landing Page"
        title="Partner Testimonials"
        description="Manage partner quotes, names, roles, and star ratings shown on the homepage."
      />
      {query.isPending ? (
        <Loading label="Loading testimonials..." />
      ) : query.isError ? (
        <ErrorText error={query.error} />
      ) : (
        <TestimonialsEditorForm initialItems={query.data?.items} />
      )}
    </div>
  );
}
