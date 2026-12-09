
"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getAdminPortfolioProjects,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    uploadPortfolioImage,
    getPortfolioProjectBySlug,
    getPortfolioImageUrl
} from "../../../services";

import { Plus, Pencil, ImagePlus, Upload, Trash2, X, Save } from "lucide-react";

const emptyForm = {
    title: "",
    slug: "",
    tag: "",
    description: "",
    image: "",
    link: "",
    sortOrder: 0,
    isPublished: true,
};

export default function PortfolioAdminPage() {
    const queryClient = useQueryClient();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const { data, isLoading, isError } = useQuery({
        queryKey: ["adminPortfolioProjects"],
        queryFn: getAdminPortfolioProjects,
    });

    const projects = data?.data || [];

    const refresh = () => {
        queryClient.invalidateQueries({
            queryKey: ["adminPortfolioProjects"],
        });
        queryClient.invalidateQueries({
            queryKey: ["portfolioProjects"],
        });
    };

    const saveMutation = useMutation({
        mutationFn: async () => {
            let imageUrl = form.image;

            // Upload selected image first
            if (imageFile) {
                const uploaded = await uploadPortfolioImage(imageFile);
                imageUrl = uploaded.data.imageUrl;
            }

            if (!imageUrl) {
                throw new Error("Please select a project image.");
            }

            const payload = {
                ...form,
                image: imageUrl,
            };

            return editingId
                ? updatePortfolioProject({
                    id: editingId,
                    ...payload,
                })
                : addPortfolioProject(payload);
        },

        onSuccess: () => {
            refresh();
            setForm(emptyForm);
            setEditingId(null);
            setImageFile(null);
            setImagePreview("");
            setShowForm(false);

            alert("Project saved successfully!");
        },

        onError: (error) => {
            alert(
                error.response?.data?.message ||
                error.message ||
                "Unable to save project."
            );
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deletePortfolioProject,
        onSuccess: () => {
            refresh();
            alert("Project deleted successfully!");
        },
        onError: (error) => {
            alert(error.response?.data?.message || "Unable to delete project.");
        },
    });

    const startEdit = (project) => {
        setForm({
            title: project.title || "",
            slug: project.slug || "",
            tag: project.tag || "",
            description: project.description || "",
            image: project.image || "",
            link: project.link || "",
            sortOrder: project.sortOrder || 0,
            isPublished: project.isPublished ?? true,
        });

        setImageFile(null);
        setImagePreview(project.image || "");
        setEditingId(project._id);
        setShowForm(true);
    };

    const startAdd = () => {
        setForm(emptyForm);
        setImageFile(null);
        setImagePreview("");
        setEditingId(null);
        setShowForm(true);
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    if (isLoading) {
        return <div className="p-8 text-center">Loading projects...</div>;
    }

    if (isError) {
        return <div className="p-8 text-red-600">Unable to load projects.</div>;
    }

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Portfolio Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage the projects displayed on your public website.
                    </p>
                </div>

                <button
                    onClick={startAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Project
                </button>
            </div>

            {showForm && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">
                            {editingId ? "Edit Project" : "Add New Project"}
                        </h2>

                        <button
                            onClick={() => setShowForm(false)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveMutation.mutate();
                        }}
                        className="grid grid-cols-1 gap-5 md:grid-cols-2"
                    >
                        {[
                            ["Project Title", "title"],
                            ["Slug", "slug"],
                            ["Project Tag", "tag"],
                            ["Detail Page Link (optional)", "link"],
                        ].map(([label, name]) => (
                            <div key={name}>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    {label}
                                </label>

                                <input
                                    className={inputClass}
                                    value={form[name]}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            [name]: e.target.value,
                                        }))
                                    }
                                    placeholder={`Enter ${label.toLowerCase()}`}
                                    required={[
                                        "title",
                                        "tag",
                                        "image",
                                    ].includes(name)}
                                />
                            </div>
                        ))}

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Display Order
                            </label>

                            <input
                                type="number"
                                className={inputClass}
                                value={form.sortOrder}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        sortOrder: Number(e.target.value),
                                    }))
                                }
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Project Image
                            </label>

                            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 sm:p-6">

                                {imagePreview ? (
                                    <div className="flex flex-col items-center gap-4">
                                        <img
                                            src={
                                                imagePreview.startsWith("blob:")
                                                    ? imagePreview
                                                    : getPortfolioImageUrl(imagePreview)
                                            }
                                            alt="Project preview"
                                            className="h-36 w-36 rounded-xl border border-slate-200 bg-white object-contain p-2"
                                        />

                                        <div className="flex flex-wrap justify-center gap-3">
                                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                                                <Upload size={16} />
                                                Change Image

                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (!file) return;

                                                        if (file.size > 5 * 1024 * 1024) {
                                                            alert("Image must be 5 MB or smaller.");
                                                            e.target.value = "";
                                                            return;
                                                        }

                                                        setImageFile(file);
                                                        setImagePreview(URL.createObjectURL(file));
                                                    }}
                                                />
                                            </label>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageFile(null);
                                                    setImagePreview("");
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        image: "",
                                                    }));
                                                }}
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                                            >
                                                <X size={16} />
                                                Remove
                                            </button>
                                        </div>

                                        <p className="text-xs text-slate-500">
                                            {imageFile
                                                ? imageFile.name
                                                : "Current project image"}
                                        </p>
                                    </div>
                                ) : (
                                    <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-5 text-center">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                            <ImagePlus size={26} />
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-slate-700">
                                                Click to upload project image
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                JPG, PNG or WEBP · Maximum 5 MB
                                            </p>
                                        </div>

                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;

                                                if (file.size > 5 * 1024 * 1024) {
                                                    alert("Image must be 5 MB or smaller.");
                                                    e.target.value = "";
                                                    return;
                                                }

                                                setImageFile(file);
                                                setImagePreview(URL.createObjectURL(file));
                                            }}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Project Description
                            </label>

                            <textarea
                                rows={4}
                                className={inputClass}
                                value={form.description}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        description: e.target.value,
                                    }))
                                }
                                placeholder="Enter project description"
                                required
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 md:col-span-2">
                            <input
                                type="checkbox"
                                checked={form.isPublished}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        isPublished: e.target.checked,
                                    }))
                                }
                            />
                            Publish on website
                        </label>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end md:col-span-2">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saveMutation.isPending}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                <Save size={17} />
                                {saveMutation.isPending ? "Saving..." : "Save Project"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 p-5">
                    <h2 className="font-bold text-slate-900">
                        All Portfolio Projects ({projects.length})
                    </h2>
                </div>

                {projects.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                        No projects added yet.
                    </p>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {projects.map((project) => (
                            <div
                                key={project._id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-center gap-4">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-contain"
                                    />

                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-slate-900">
                                            {project.title}
                                        </h3>

                                        <p className="text-xs text-slate-500">
                                            {project.tag} · {project.slug}
                                        </p>

                                        <span className={`mt-1 inline-block rounded-full px-2 py-1 text-xs ${project.isPublished
                                            ? "bg-green-50 text-green-700"
                                            : "bg-slate-100 text-slate-600"
                                            }`}>
                                            {project.isPublished ? "Published" : "Draft"}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => startEdit(project)}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    `Delete ${project.title}?`
                                                )
                                            ) {
                                                deleteMutation.mutate(project._id);
                                            }
                                        }}
                                        disabled={deleteMutation.isPending}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                                    >
                                        <Trash2 size={16} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
