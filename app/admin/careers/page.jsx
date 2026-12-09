
"use client";

import { useEffect, useState } from "react";

import {
    getAdminCareerJobs,
    createCareerJob,
    updateCareerJob,
    deleteCareerJob,
} from "@/services/careers";

const EMPTY_FORM = {
    title: "",
    department: "",
    location: "",
    type: "Full-time",
    summary: "",
    description: "",
    requirements: "",
    isPublished: false,
};

export default function CareersManagementPage() {
    const [jobs, setJobs] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchJobs = async () => {
        try {
            setLoading(true);
            const result = await getAdminCareerJobs();
            setJobs(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                ...form,
                requirements: form.requirements
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean),
            };

            if (editingId) {
                await updateCareerJob(editingId, payload);
                setSuccess("Job updated successfully.");
            } else {
                await createCareerJob(payload);
                setSuccess("Job created successfully.");
            }

            setForm(EMPTY_FORM);
            setEditingId(null);

            await fetchJobs();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (job) => {
        setEditingId(job._id);

        setForm({
            title: job.title,
            department: job.department,
            location: job.location,
            type: job.type,
            summary: job.summary,
            description: job.description || "",
            requirements: (job.requirements || []).join("\n"),
            isPublished: job.isPublished,
        });

        setError("");
        setSuccess("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this job?")) {
            return;
        }

        try {
            setError("");
            setSuccess("");

            await deleteCareerJob(id);
            setSuccess("Job deleted successfully.");

            await fetchJobs();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setError("");
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6 text-white">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold">
                        Careers Management
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Create and manage job opportunities.
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg bg-red-500/10 p-4 text-red-400">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 rounded-lg bg-green-500/10 p-4 text-green-400">
                        {success}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="mb-10 space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6"
                >
                    <h2 className="text-xl font-bold">
                        {editingId ? "Edit Job" : "Add New Job"}
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">

                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Job Title"
                            required
                            className="rounded-lg border border-white/10 bg-slate-900 p-3"
                        />

                        <input
                            name="department"
                            value={form.department}
                            onChange={handleChange}
                            placeholder="Department"
                            required
                            className="rounded-lg border border-white/10 bg-slate-900 p-3"
                        />

                        <input
                            name="location"
                            value={form.location}
                            onChange={handleChange}
                            placeholder="Location"
                            required
                            className="rounded-lg border border-white/10 bg-slate-900 p-3"
                        />

                        <select
                            name="type"
                            value={form.type}
                            onChange={handleChange}
                            className="rounded-lg border border-white/10 bg-slate-900 p-3"
                        >
                            <option>Full-time</option>
                            <option>Part-time</option>
                            <option>Internship</option>
                            <option>Contract</option>
                        </select>
                    </div>

                    <textarea
                        name="summary"
                        value={form.summary}
                        onChange={handleChange}
                        placeholder="Short Job Summary"
                        required
                        rows={3}
                        className="w-full rounded-lg border border-white/10 bg-slate-900 p-3"
                    />

                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Full Job Description"
                        rows={4}
                        className="w-full rounded-lg border border-white/10 bg-slate-900 p-3"
                    />

                    <textarea
                        name="requirements"
                        value={form.requirements}
                        onChange={handleChange}
                        placeholder="Requirements (one per line)"
                        rows={4}
                        className="w-full rounded-lg border border-white/10 bg-slate-900 p-3"
                    />

                    <label className="flex items-center gap-3 text-sm">
                        <input
                            type="checkbox"
                            name="isPublished"
                            checked={form.isPublished}
                            onChange={handleChange}
                            className="h-4 w-4"
                        />
                        Publish this job on the public Careers page
                    </label>

                    <div className="flex flex-wrap gap-3">

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Job"
                                    : "Create Job"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="rounded-lg border border-white/20 px-6 py-3"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-white/10">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-white/10">
                            <tr>
                                <th className="p-4">Job Title</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">Location</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {jobs.map((job) => (
                                <tr
                                    key={job._id}
                                    className="border-t border-white/10"
                                >
                                    <td className="p-4 font-semibold">
                                        {job.title}
                                    </td>

                                    <td className="p-4">
                                        {job.department}
                                    </td>

                                    <td className="p-4">
                                        {job.location}
                                    </td>

                                    <td className="p-4">
                                        {job.type}
                                    </td>

                                    <td className="p-4">
                                        {job.isPublished
                                            ? "Published"
                                            : "Draft"}
                                    </td>

                                    <td className="p-4">
                                        <div className="flex gap-3">

                                            <button
                                                onClick={() => handleEdit(job)}
                                                className="text-blue-400"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDelete(job._id)
                                                }
                                                className="text-red-400"
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {!loading && jobs.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-gray-400"
                                    >
                                        No jobs created yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {loading && (
                        <p className="p-6 text-center text-gray-400">
                            Loading jobs...
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
