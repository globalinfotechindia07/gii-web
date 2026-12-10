"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Plus, Save, Trash2, X } from "lucide-react";
import {
  getLandingImageUrl,
  getPartnersSection,
  updatePartnersSection,
  uploadLandingImage,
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

const emptyPartner = { name: "", iconName: "Building2", imageUrl: "" };

function PartnersForm({ initialData }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    badge: initialData.badge || "Trusted Partnerships",
    title: initialData.title || "Powering Industry Leaders",
    highlight: initialData.highlight || "Industry Leaders",
    description: initialData.description || "",
    certTitle: initialData.certTitle || "Certified Enterprise Partner",
    certSubtitle: initialData.certSubtitle || "",
  });
  const [partners, setPartners] = useState(initialData.partners || [emptyPartner]);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => updatePartnersSection({ ...form, partners }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData(["partnersContent"], {
        badge: data.badge,
        title: data.title,
        highlight: data.highlight,
        description: data.description,
        certTitle: data.certTitle,
        certSubtitle: data.certSubtitle,
        partners: data.partners,
      });
      queryClient.invalidateQueries({ queryKey: ["partnersContent"] });
    },
    onError: setError,
  });

  const updatePartner = (idx, patch) => {
    setPartners((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  const handleImageUpload = async (idx, file) => {
    if (!file) return;
    setError(null);
    setUploadingIdx(idx);
    try {
      const res = await uploadLandingImage(file);
      updatePartner(idx, { imageUrl: res.url });
    } catch (err) {
      setError(err);
    } finally {
      setUploadingIdx(null);
    }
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
          Section Header &amp; Certified Partner Badge
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Badge">
            <input
              required
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Heading">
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
        </div>
        <Field label="Description">
          <textarea
            required
            minLength={10}
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className={inputClass}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bottom Badge Title">
            <input
              required
              value={form.certTitle}
              onChange={(e) => setForm({ ...form, certTitle: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Bottom Badge Subtitle">
            <input
              required
              value={form.certSubtitle}
              onChange={(e) => setForm({ ...form, certSubtitle: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Partners ({partners.length})</h2>
          <p className="text-xs text-slate-500">
            Select an icon OR upload a partner logo/image for each item.
          </p>
        </div>
        {partners.length < 30 && (
          <button
            type="button"
            onClick={() => setPartners((prev) => [...prev, { ...emptyPartner }])}
            className={secondaryButtonClass}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus size={15} /> Add Partner
            </span>
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {partners.map((partner, idx) => {
          const PreviewIcon = getLandingIcon(partner.iconName, "Building2");
          const imgSrc = getLandingImageUrl(partner.imageUrl);
          return (
            <Panel key={idx} className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-lg bg-slate-100 text-blue-700">
                    {imgSrc ? (
                      <img src={imgSrc} alt={partner.name || "Partner logo"} className="h-full w-full object-contain p-1" />
                    ) : (
                      <PreviewIcon size={18} />
                    )}
                  </div>
                  <span className="text-sm font-bold text-slate-900">Partner #{idx + 1}</span>
                </div>
                {partners.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPartners((prev) => prev.filter((_, i) => i !== idx))}
                    className={dangerButtonClass}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Trash2 size={14} /> Remove
                    </span>
                  </button>
                )}
              </div>

              <Field label="Partner Name">
                <input
                  required
                  minLength={2}
                  value={partner.name}
                  onChange={(e) => updatePartner(idx, { name: e.target.value })}
                  className={inputClass}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Select Icon">
                  <select
                    value={partner.iconName || "Building2"}
                    onChange={(e) => updatePartner(idx, { iconName: e.target.value })}
                    className={inputClass}
                  >
                    {LANDING_ICON_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Or Upload Logo / Image">
                  <div className="mt-1.5 flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <ImagePlus size={15} />
                      <span>{uploadingIdx === idx ? "Uploading..." : "Upload Logo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        disabled={uploadingIdx === idx}
                        onChange={(e) => {
                          handleImageUpload(idx, e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {partner.imageUrl && (
                      <button
                        type="button"
                        onClick={() => updatePartner(idx, { imageUrl: "" })}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <X size={13} /> Clear
                      </button>
                    )}
                  </div>
                </Field>
              </div>
            </Panel>
          );
        })}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saveMutation.isPending} className={buttonClass}>
          <span className="inline-flex items-center gap-2">
            <Save size={16} />
            {saveMutation.isPending ? "Saving..." : "Save Industry Partners"}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminPartnersPage() {
  const query = useQuery({
    queryKey: ["partnersContent"],
    queryFn: getPartnersSection,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading
        eyebrow="Landing Page"
        title="Industry Partners"
        description="Manage the Powering Industry Leaders section, partner logos, icons, and certified partner badge."
      />
      {query.isPending ? (
        <Loading label="Loading partners..." />
      ) : query.isError ? (
        <ErrorText error={query.error} />
      ) : (
        <PartnersForm initialData={query.data} />
      )}
    </div>
  );
}
