
"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
    getAdminPortfolioProjects,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    uploadPortfolioImage,
    getPortfolioImageUrl,
} from "../../../services";

import {
    Plus,
    Pencil,
    ImagePlus,
    Upload,
    Trash2,
    X,
    Save,
} from "lucide-react";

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

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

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

    // IMAGE SELECTION
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            alert("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            alert("Image must be 5 MB or smaller.");
            e.target.value = "";
            return;
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    // SAVE PROJECT
    const saveMutation = useMutation({
        mutationFn: async () => {
            let imageUrl = form.image || "";

            console.log("Selected image file:", imageFile);
            console.log("Existing image:", form.image);

            // Upload only when a new image is selected
            if (imageFile) {
                const uploaded = await uploadPortfolioImage(imageFile);

                console.log("Image upload API response:", uploaded);

                // Supports common response structures
                imageUrl =
                    uploaded?.data?.imageUrl ||
                    uploaded?.imageUrl ||
                    uploaded?.data?.data?.imageUrl ||
                    "";

                console.log("Uploaded image URL:", imageUrl);
            }

            if (!imageUrl) {
                throw new Error(
                    "Image upload failed. Please select an image and try again."
                );
            }

            const payload = {
                ...form,
                image: imageUrl,
                sortOrder: Number(form.sortOrder) || 0,
            };

            console.log("Final project payload:", payload);

            if (editingId) {
                return updatePortfolioProject({
                    id: editingId,
                    ...payload,
                });
            }

            return addPortfolioProject(payload);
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
            console.error("Portfolio save error:", error);
            console.error("API error response:", error.response?.data);

            alert(
                error.response?.data?.message ||
                error.message ||
                "Unable to save project."
            );
        },
    });

    // DELETE PROJECT
    const deleteMutation = useMutation({
        mutationFn: deletePortfolioProject,

        onSuccess: () => {
            refresh();
            alert("Project deleted successfully!");
        },

        onError: (error) => {
            alert(
                error.response?.data?.message ||
                "Unable to delete project."
            );
        },
    });

    // ADD PROJECT
    const startAdd = () => {
        setForm(emptyForm);
        setImageFile(null);
        setImagePreview("");
        setEditingId(null);
        setShowForm(true);
    };

    // EDIT PROJECT
    const startEdit = (project) => {
        setForm({
            title: project.title || "",
            slug: project.slug || "",
            tag: project.tag || "",
            description: project.description || "",
            image: project.image || "",
            link: project.link || "",
            sortOrder: project.sortOrder ?? 0,
            isPublished: project.isPublished ?? true,
        });

        setImageFile(null);

        setImagePreview(
            project.image
                ? getPortfolioImageUrl(project.image)
                : ""
        );

        setEditingId(project._id);
        setShowForm(true);
    };

    // CLOSE FORM
    const closeForm = () => {
        setShowForm(false);
        setForm(emptyForm);
        setImageFile(null);
        setImagePreview("");
        setEditingId(null);
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    if (isLoading) {
        return (
            <div className="p-8 text-center text-sm text-slate-500">
                Loading projects...
            </div>
        );
    }

    if (isError) {
        return (
            <div className="p-8 text-center text-sm text-red-600">
                Unable to load projects.
            </div>
        );
    }

    return (
        <div className="w-full space-y-6">

            {/* HEADER */}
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
                    type="button"
                    onClick={startAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add Project
                </button>

            </div>

            {/* ADD / EDIT FORM */}
            {showForm && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

                    <div className="mb-6 flex items-center justify-between">

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                {editingId ? "Edit Project" : "Add New Project"}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Add your project information and image.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={closeForm}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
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

                        {/* BASIC FIELDS */}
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
                                    type="text"
                                    className={inputClass}
                                    value={form[name]}
                                    onChange={(e) =>
                                        setForm((prev) => ({
                                            ...prev,
                                            [name]: e.target.value,
                                        }))
                                    }
                                    placeholder={`Enter ${label.toLowerCase()}`}
                                    required={["title", "slug", "tag"].includes(name)}
                                />

                            </div>
                        ))}

                        {/* DISPLAY ORDER */}
                        <div>

                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Display Order
                            </label>

                            <input
                                type="number"
                                min="0"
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

                        {/* IMAGE UPLOAD */}
                        <div className="md:col-span-2">

                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Project Image
                            </label>

                            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 sm:p-6">

                                {imagePreview ? (

                                    <div className="flex flex-col items-center gap-4">

                                        <img
                                            src={imagePreview}
                                            alt="Project preview"
                                            className="h-40 w-40 rounded-xl border border-slate-200 bg-white object-contain p-2"
                                        />

                                        <div className="flex flex-wrap justify-center gap-3">

                                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700">

                                                <Upload size={16} />
                                                Change Image

                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    className="hidden"
                                                    onChange={handleImageChange}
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
                                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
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

                                    <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-6 text-center">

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
                                            onChange={handleImageChange}
                                        />

                                    </label>

                                )}

                            </div>

                        </div>

                        {/* DESCRIPTION */}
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

                        {/* PUBLISH */}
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
                                className="h-4 w-4 accent-blue-600"
                            />

                            Publish on website

                        </label>

                        {/* ACTION BUTTONS */}
                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end md:col-span-2">

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={saveMutation.isPending}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saveMutation.isPending}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >

                                <Save size={17} />

                                {saveMutation.isPending
                                    ? "Uploading & Saving..."
                                    : "Save Project"}

                            </button>

                        </div>

                    </form>

                </section>
            )}

            {/* ALL PROJECTS */}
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
                                        src={getPortfolioImageUrl(project.image)}
                                        alt={project.title}
                                        className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 bg-white object-contain"
                                    />

                                    <div className="min-w-0">

                                        <h3 className="font-semibold text-slate-900">
                                            {project.title}
                                        </h3>

                                        <p className="text-xs text-slate-500">
                                            {project.tag} · {project.slug}
                                        </p>

                                        <span
                                            className={`mt-1 inline-block rounded-full px-2 py-1 text-xs ${project.isPublished
                                                ? "bg-green-50 text-green-700"
                                                : "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {project.isPublished
                                                ? "Published"
                                                : "Draft"}
                                        </span>

                                    </div>

                                </div>

                                <div className="flex gap-2">

                                    <button
                                        type="button"
                                        onClick={() => startEdit(project)}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        <Pencil size={16} />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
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
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
