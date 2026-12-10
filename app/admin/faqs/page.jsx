"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { HelpCircle, Plus, Save, Trash2 } from "lucide-react";
import { getFaqs, updateFaqs } from "../../../services";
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

const emptyFaq = { q: "", a: "" };

function FaqEditorForm({ initialItems }) {
  const queryClient = useQueryClient();
  const [items, setItems] = useState(initialItems?.length ? initialItems : [emptyFaq]);
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => updateFaqs({ items }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData(["faqsContent"], { items: data.items });
      queryClient.invalidateQueries({ queryKey: ["faqsContent"] });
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
          <h2 className="text-lg font-bold text-slate-900">FAQ Items ({items.length})</h2>
          <p className="text-xs text-slate-500">
            Questions and answers displayed in the Frequently Asked Questions section on the homepage.
          </p>
        </div>
        {items.length < 30 && (
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { ...emptyFaq }])}
            className={secondaryButtonClass}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus size={15} /> Add FAQ
            </span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => (
          <Panel key={idx} className="space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <HelpCircle size={15} />
                </span>
                <span className="text-sm font-bold text-slate-900">Question #{idx + 1}</span>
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

            <Field label="Question">
              <input
                required
                minLength={5}
                placeholder="e.g. What services does your company provide?"
                value={item.q}
                onChange={(e) => updateItem(idx, { q: e.target.value })}
                className={inputClass}
              />
            </Field>

            <Field label="Answer">
              <textarea
                required
                minLength={10}
                rows={3}
                placeholder="Write a clear answer..."
                value={item.a}
                onChange={(e) => updateItem(idx, { a: e.target.value })}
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
            {saveMutation.isPending ? "Saving FAQs..." : "Save FAQs"}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminFaqsPage() {
  const query = useQuery({
    queryKey: ["faqsContent"],
    queryFn: getFaqs,
  });

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading
        eyebrow="Landing Page"
        title="Frequently Asked Questions"
        description="Manage FAQ questions and answers shown on the homepage."
      />
      {query.isPending ? (
        <Loading label="Loading FAQs..." />
      ) : query.isError ? (
        <ErrorText error={query.error} />
      ) : (
        <FaqEditorForm initialItems={query.data?.items} />
      )}
    </div>
  );
}
