"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Plus, Save, Trash2, X } from "lucide-react";
import {
  getLandingImageUrl,
  getWhyChooseUs,
  updateWhyChooseUs,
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

const emptyCard = {
  iconName: "Lightbulb",
  imageUrl: "",
  title: "",
  description: "",
  tag: "",
};

function WhyChooseUsForm({ initialData }) {
  const queryClient = useQueryClient();
  const [header, setHeader] = useState(initialData.header);
  const [cards, setCards] = useState(initialData.cards || [emptyCard]);
  const [uploadingIdx, setUploadingIdx] = useState(null);
  const [error, setError] = useState(null);

  const saveMutation = useMutation({
    mutationFn: () => updateWhyChooseUs({ header, cards }),
    onSuccess: (data) => {
      setError(null);
      queryClient.setQueryData(["whyChooseUsContent"], {
        header: data.header,
        cards: data.cards,
      });
      queryClient.invalidateQueries({ queryKey: ["whyChooseUsContent"] });
    },
    onError: setError,
  });

  const updateCard = (idx, patch) => {
    setCards((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const handleImageUpload = async (idx, file) => {
    if (!file) return;
    setError(null);
    setUploadingIdx(idx);
    try {
      const res = await uploadLandingImage(file);
      updateCard(idx, { imageUrl: res.url });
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

      {/* Header Settings */}
      <Panel className="space-y-4">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          Section Header
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Badge">
            <input
              required
              value={header.badge}
              onChange={(e) => setHeader({ ...header, badge: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Heading">
            <input
              required
              value={header.title}
              onChange={(e) => setHeader({ ...header, title: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="Highlight Text (Red)">
            <input
              value={header.highlight}
              onChange={(e) => setHeader({ ...header, highlight: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Description">
          <textarea
            required
            minLength={10}
            rows={2}
            value={header.description}
            onChange={(e) => setHeader({ ...header, description: e.target.value })}
            className={inputClass}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="CTA Button Label">
            <input
              required
              value={header.ctaLabel}
              onChange={(e) => setHeader({ ...header, ctaLabel: e.target.value })}
              className={inputClass}
            />
          </Field>
          <Field label="CTA Button Link">
            <input
              required
              value={header.ctaHref}
              onChange={(e) => setHeader({ ...header, ctaHref: e.target.value })}
              className={inputClass}
            />
          </Field>
        </div>
      </Panel>

      {/* Cards */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Feature Cards ({cards.length})</h2>
          <p className="text-xs text-slate-500">
            Choose an icon OR upload a custom icon/image for each card.
          </p>
        </div>
        {cards.length < 12 && (
          <button
            type="button"
            onClick={() => setCards((prev) => [...prev, { ...emptyCard }])}
            className={secondaryButtonClass}
          >
            <span className="inline-flex items-center gap-1.5">
              <Plus size={15} /> Add Card
            </span>
          </button>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {cards.map((card, idx) => {
          const PreviewIcon = getLandingIcon(card.iconName, "Lightbulb");
          const imgSrc = getLandingImageUrl(card.imageUrl);
          return (
            <Panel key={idx} className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-lg bg-blue-50 text-blue-700">
                    {imgSrc ? (
                      <img src={imgSrc} alt={card.title || "Card icon"} className="h-full w-full object-cover" />
                    ) : (
                      <PreviewIcon size={18} />
                    )}
                  </div>
                  <span className="text-sm font-bold text-slate-900">Card #{idx + 1}</span>
                </div>
                {cards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setCards((prev) => prev.filter((_, i) => i !== idx))}
                    className={dangerButtonClass}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Trash2 size={14} /> Remove
                    </span>
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    required
                    minLength={2}
                    value={card.title}
                    onChange={(e) => updateCard(idx, { title: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="Bottom Tag">
                  <input
                    required
                    value={card.tag}
                    onChange={(e) => updateCard(idx, { tag: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Description">
                <textarea
                  required
                  minLength={10}
                  rows={2}
                  value={card.description}
                  onChange={(e) => updateCard(idx, { description: e.target.value })}
                  className={inputClass}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Select Icon">
                  <select
                    value={card.iconName || "Lightbulb"}
                    onChange={(e) => updateCard(idx, { iconName: e.target.value })}
                    className={inputClass}
                  >
                    {LANDING_ICON_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Or Upload Custom Icon / Image">
                  <div className="mt-1.5 flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <ImagePlus size={15} />
                      <span>{uploadingIdx === idx ? "Uploading..." : "Upload Image"}</span>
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
                    {card.imageUrl && (
                      <button
                        type="button"
                        onClick={() => updateCard(idx, { imageUrl: "" })}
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
            {saveMutation.isPending ? "Saving..." : "Save Why Choose Us"}
          </span>
        </button>
      </div>
    </form>
  );
}

export default function AdminWhyChooseUsPage() {
  const query = useQuery({
    queryKey: ["whyChooseUsContent"],
    queryFn: getWhyChooseUs,
  });

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeading
        eyebrow="Landing Page"
        title="Why Choose Us"
        description="Manage the Our Edge header, feature cards, icons, or custom uploaded images."
      />
      {query.isPending ? (
        <Loading label="Loading Why Choose Us..." />
      ) : query.isError ? (
        <ErrorText error={query.error} />
      ) : (
        <WhyChooseUsForm initialData={query.data} />
      )}
    </div>
  );
}
