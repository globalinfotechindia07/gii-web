"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Scale, ShieldCheck, Trash2 } from "lucide-react";
import {
  getPrivacyPolicy,
  getTermsConditions,
  updatePrivacyPolicy,
  updateTermsConditions,
} from "../../../services";
import { LANDING_ICON_NAMES, getLandingIcon } from "../../components/LandingIcons";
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

function LegalEditorForm({ queryKey, initialData, onSave, saveLabel }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    badge: initialData.badge || "",
    title: initialData.title || "",
    highlight: initialData.highlight || "",
    subtitle: initialData.subtitle || "",
    updatedLabel: initialData.updatedLabel || "",
  });
  const [sections, setSections] = useState(
    initialData.sections || [{ iconName: "ShieldCheck", title: "", body: "" }]
  );
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => onSave({ ...form, sections }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData([queryKey], {
        badge: data.badge,
        title: data.title,
        highlight: data.highlight,
        subtitle: data.subtitle,
        updatedLabel: data.updatedLabel,
        sections: data.sections,
      });
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
    onError: setError,
  });

  const updateSection = (idx, patch) => {
    setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        saveMutation.mutate();
      }}
      className="space-y-6"
    >
      {error && <ErrorText error={error} />}

      <Panel className="space-y-4">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          Page Header
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Badge">
            <input
              required
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Title">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Highlight Text (Red)">
            <input
              value={form.highlight}
              onChange={(e) => setForm({ ...form, highlight: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Date Label">
            <input
              required
              value={form.updatedLabel}
              onChange={(e) => setForm({ ...form, updatedLabel: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Subtitle">
          <textarea
            required
            minLength={10}
            rows={2}
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className={inputClass}
          />
        </Field>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Sections ({sections.length})</h2>
          <p className="text-xs text-slate-500">
            Add, edit, or remove clauses shown to visitors.
          </p>
        </div>
        {sections.length < 30 && (
          <button
            type="button"
            onClick={() =>
              setSections((prev) => [...prev, { iconName: "ShieldCheck", title: "", body: "" }])
            }
            className={secondaryButtonClass}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus size={15} /> Add Section
            </span>
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((sec, idx) => {
          const PreviewIcon = getLandingIcon(sec.iconName, "ShieldCheck");
          return (
            <Panel key={idx} className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-700">
                    <PreviewIcon size={16} />
                  </span>
                  <span className="text-sm font-bold text-slate-900">Section #{idx + 1}</span>
                </div>
                {sections.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                    className={dangerButtonClass}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Trash2 size={14} /> Remove
                    </span>
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
                <Field label="Section Heading">
                  <input
                    required
                    minLength={2}
                    value={sec.title}
                    onChange={(e) => updateSection(idx, { title: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Icon">
                  <select
                    value={sec.iconName || "ShieldCheck"}
                    onChange={(e) => updateSection(idx, { iconName: e.target.value })}
                    className={inputClass}
                  >
                    {LANDING_ICON_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Content">
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={sec.body}
                  onChange={(e) => updateSection(idx, { body: e.target.value })}
                  className={inputClass}
                />
              </Field>
            </Panel>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saveMutation.isPending} className={buttonClass}>
          <span className="inline-flex items-center gap-2">
            <Save size={16} />
            {saveMutation.isPending ? "Saving..." : saveLabel}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminLegalPage() {
  const [tab, setTab] = useState("privacy");

  const privacyQuery = useQuery({
    queryKey: ["privacyPolicyContent"],
    queryFn: getPrivacyPolicy,
  });

  const termsQuery = useQuery({
    queryKey: ["termsConditionsContent"],
    queryFn: getTermsConditions,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeading
        eyebrow="Website Legal"
        title="Privacy Policy & Terms"
        description="Manage Privacy Policy (/privacy_policy) and Terms & Conditions (/terms_and_condition) dynamically."
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("privacy")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "privacy"
              ? "portal-primary-btn bg-blue-600 text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ShieldCheck size={16} />
          Privacy Policy
        </button>
        <button
          type="button"
          onClick={() => setTab("terms")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "terms"
              ? "portal-primary-btn bg-blue-600 text-white shadow-sm"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Scale size={16} />
          Terms &amp; Conditions
        </button>
      </div>

      {tab === "privacy" ? (
        privacyQuery.isPending ? (
          <Loading label="Loading Privacy Policy..." />
        ) : privacyQuery.isError ? (
          <ErrorText error={privacyQuery.error} />
        ) : (
          <LegalEditorForm
            key="privacy-form"
            queryKey="privacyPolicyContent"
            initialData={privacyQuery.data}
            onSave={updatePrivacyPolicy}
            saveLabel="Save Privacy Policy"
          />
        )
      ) : termsQuery.isPending ? (
        <Loading label="Loading Terms & Conditions..." />
      ) : termsQuery.isError ? (
        <ErrorText error={termsQuery.error} />
      ) : (
        <LegalEditorForm
          key="terms-form"
          queryKey="termsConditionsContent"
          initialData={termsQuery.data}
          onSave={updateTermsConditions}
          saveLabel="Save Terms & Conditions"
        />
      )}
    </div>
  );
}
