
"use client";

import { useEffect, useState } from "react";

import {
    getCareerApplications,
    updateCareerApplicationStatus,
    deleteCareerApplication,
} from "@/services/careers";

const STATUSES = [
    "New",
    "Reviewed",
    "Shortlisted",
    "Interview Scheduled",
    "Selected",
    "Rejected",
];

export default function CareerApplicationsPage() {
    const [applications, setApplications] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selected, setSelected] = useState(null);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (search.trim()) params.search = search.trim();
            if (status) params.status = status;

            const result = await getCareerApplications(params);

            setApplications(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplications();
    }, [search, status]);

    const changeStatus = async (id, newStatus) => {
        try {
            await updateCareerApplicationStatus(id, newStatus);

            if (selected?._id === id) {
                setSelected((prev) => ({
                    ...prev,
                    status: newStatus,
                }));
            }

            await fetchApplications();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this application?")) return;

        try {
            await deleteCareerApplication(id);

            if (selected?._id === id) {
                setSelected(null);
            }

            await fetchApplications();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6 text-white">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold">
                        Career Applications
                    </h1>

                    <p className="mt-2 text-gray-400">
                        Manage and review job applicants.
                    </p>
                </div>

                {error && (
                    <p className="mb-4 rounded-lg bg-red-500/10 p-4 text-red-400">
                        {error}
                    </p>
                )}

                <div className="mb-6 flex flex-wrap gap-4">

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, email or phone..."
                        className="min-w-64 flex-1 rounded-lg border border-white/10 bg-white/5 p-3"
                    />

                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-900 p-3"
                    >
                        <option value="">All Statuses</option>

                        {STATUSES.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/10">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-white/10">
                            <tr>
                                <th className="p-4">Applicant</th>
                                <th className="p-4">Job Position</th>
                                <th className="p-4">Phone</th>
                                <th className="p-4">Applied On</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {applications.map((app) => (
                                <tr
                                    key={app._id}
                                    className="border-t border-white/10"
                                >
                                    <td className="p-4">
                                        <p className="font-semibold">
                                            {app.name}
                                        </p>

                                        <p className="text-xs text-gray-400">
                                            {app.email}
                                        </p>
                                    </td>

                                    <td className="p-4">
                                        {app.job?.title || "Job unavailable"}
                                    </td>

                                    <td className="p-4">
                                        {app.phone}
                                    </td>

                                    <td className="p-4">
                                        {new Date(app.createdAt).toLocaleDateString()}
                                    </td>

                                    <td className="p-4">
                                        <select
                                            value={app.status}
                                            onChange={(e) =>
                                                changeStatus(app._id, e.target.value)
                                            }
                                            className="rounded-lg border border-white/10 bg-slate-900 p-2"
                                        >
                                            {STATUSES.map((item) => (
                                                <option key={item} value={item}>
                                                    {item}
                                                </option>
                                            ))}
                                        </select>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex gap-3">

                                            <button
                                                onClick={() => setSelected(app)}
                                                className="text-blue-400"
                                            >
                                                View
                                            </button>

                                            <button
                                                onClick={() => handleDelete(app._id)}
                                                className="text-red-400"
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {!loading && applications.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="p-8 text-center text-gray-400"
                                    >
                                        No applications found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {loading && (
                        <p className="p-6 text-center text-gray-400">
                            Loading applications...
                        </p>
                    )}
                </div>

                {selected && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 p-6">

                            <div className="mb-5 flex justify-between">
                                <h2 className="text-xl font-bold">
                                    Applicant Details
                                </h2>

                                <button
                                    onClick={() => setSelected(null)}
                                    className="text-gray-400"
                                >
                                    Close
                                </button>
                            </div>

                            <div className="space-y-3 text-sm">

                                <p>
                                    <strong>Name:</strong> {selected.name}
                                </p>

                                <p>
                                    <strong>Email:</strong> {selected.email}
                                </p>

                                <p>
                                    <strong>Phone:</strong> {selected.phone}
                                </p>

                                <p>
                                    <strong>Position:</strong>{" "}
                                    {selected.job?.title}
                                </p>

                                <p>
                                    <strong>Status:</strong> {selected.status}
                                </p>

                                <p>
                                    <strong>Portfolio:</strong>{" "}
                                    {selected.portfolio ? (
                                        <a
                                            href={selected.portfolio}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-400 underline"
                                        >
                                            Open Portfolio
                                        </a>
                                    ) : "Not provided"}
                                </p>

                                <div>
                                    <strong>Applicant Message:</strong>
                                    <p className="mt-2 whitespace-pre-wrap text-gray-300">
                                        {selected.message || "No message provided."}
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
