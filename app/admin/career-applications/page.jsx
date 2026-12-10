
"use client";

import { useEffect, useState } from "react";
import QuillEditor from "@/app/components/portal/QuillEditor";

import {
    getCareerApplications,
    getCareerResumeUrl,
    updateCareerApplicationStatus,
    deleteCareerApplication,
    getCareerEmailSettings,
    updateCareerEmailSettings,
} from "@/services/careers";

const STATUSES = [
    "New",
    "Reviewed",
    "Shortlisted",
    "Interview Scheduled",
    "Selected",
    "Offer Sent",
    "Rejected",
];

const TEMPLATE_OPTIONS = [
    ["CAREER_MSG_RECEIVED", "Application Received"],
    ["CAREER_MSG_SHORTLISTED", "Shortlisted (Next Round)"],
    ["CAREER_MSG_INTERVIEW", "Interview Scheduled"],
    ["CAREER_MSG_SELECTED", "Selected"],
    ["CAREER_MSG_OFFER", "Offer Sent"],
    ["CAREER_MSG_REJECTED", "Rejected"],
];

export default function CareerApplicationsPage() {
    const [applications, setApplications] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showEmailSettings, setShowEmailSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [selectedTemplateKey, setSelectedTemplateKey] = useState("CAREER_MSG_RECEIVED");
    const [emailSettings, setEmailSettings] = useState({
        HR_NAME: "",
        HR_EMAIL: "",
        COMPANY_NAME: "",
        CAREER_MSG_RECEIVED: "",
        CAREER_MSG_SHORTLISTED: "",
        CAREER_MSG_INTERVIEW: "",
        CAREER_MSG_SELECTED: "",
        CAREER_MSG_OFFER: "",
        CAREER_MSG_REJECTED: "",
    });

    useEffect(() => {
        if (!showEmailSettings) return;
        getCareerEmailSettings()
            .then((res) => {
                if (res?.data) setEmailSettings(res.data);
            })
            .catch(() => {});
    }, [showEmailSettings]);

    const handleSaveEmailSettings = async (e) => {
        e.preventDefault();
        setSavingSettings(true);
        try {
            await updateCareerEmailSettings(emailSettings);
            setShowEmailSettings(false);
        } catch (err) {
            setError(err.message || "Failed to save email settings.");
        } finally {
            setSavingSettings(false);
        }
    };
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

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold">
                            Career Applications
                        </h1>

                        <p className="mt-2 text-gray-400">
                            Manage and review job applicants.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowEmailSettings((prev) => !prev)}
                        className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                    >
                        {showEmailSettings ? "Close Email & HR Settings" : "Email & HR Settings"}
                    </button>
                </div>

                {showEmailSettings && (
                    <form
                        onSubmit={handleSaveEmailSettings}
                        className="mb-8 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6"
                    >
                        <h2 className="text-lg font-semibold text-white">
                            HR &amp; Email Message Templates
                        </h2>
                        <div className="grid gap-4 md:grid-cols-3">
                            <label className="block text-xs text-gray-400">
                                HR Name
                                <input
                                    value={emailSettings.HR_NAME}
                                    onChange={(e) => setEmailSettings({ ...emailSettings, HR_NAME: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 p-2.5 text-sm text-white"
                                    placeholder="HR Team"
                                />
                            </label>
                            <label className="block text-xs text-gray-400">
                                HR Email
                                <input
                                    type="text"
                                    value={emailSettings.HR_EMAIL}
                                    onChange={(e) => setEmailSettings({ ...emailSettings, HR_EMAIL: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 p-2.5 text-sm text-white"
                                    placeholder="hr@company.com"
                                />
                            </label>
                            <label className="block text-xs text-gray-400">
                                Company Name
                                <input
                                    value={emailSettings.COMPANY_NAME}
                                    onChange={(e) => setEmailSettings({ ...emailSettings, COMPANY_NAME: e.target.value })}
                                    className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 p-2.5 text-sm text-white"
                                    placeholder="Global Infotech India"
                                />
                            </label>
                        </div>
                        <div className="space-y-3">
                            <label className="block text-xs font-medium text-slate-600">
                                Select Email Template
                                <select
                                    value={selectedTemplateKey}
                                    onChange={(e) => setSelectedTemplateKey(e.target.value)}
                                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
                                >
                                    {TEMPLATE_OPTIONS.map(([key, label]) => (
                                        <option key={key} value={key}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <div className="block text-xs font-medium text-slate-600">
                                <span className="mb-1 block">
                                    {TEMPLATE_OPTIONS.find(([k]) => k === selectedTemplateKey)?.[1]} Message
                                </span>
                                <QuillEditor
                                    key={selectedTemplateKey}
                                    value={emailSettings[selectedTemplateKey] || ""}
                                    onChange={(val) =>
                                        setEmailSettings((prev) => ({
                                            ...prev,
                                            [selectedTemplateKey]: val,
                                        }))
                                    }
                                    placeholder="Enter the email message for this stage..."
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowEmailSettings(false)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={savingSettings}
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                            >
                                {savingSettings ? "Saving..." : "Save Email Settings"}
                            </button>
                        </div>
                    </form>
                )}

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
                                    {selected.position || selected.job?.title || "—"}
                                </p>

                                <p>
                                    <strong>Status:</strong> {selected.status}
                                </p>

                                <p>
                                    <strong>Years of Experience:</strong>{" "}
                                    {selected.yearsOfExperience || "Not provided"}
                                </p>

                                <p>
                                    <strong>Projects Completed:</strong>{" "}
                                    {selected.projectsCompleted || "Not provided"}
                                </p>

                                <p>
                                    <strong>Current Company / College:</strong>{" "}
                                    {selected.currentOrganization || "Not provided"}
                                </p>

                                <p>
                                    <strong>Resume:</strong>{" "}
                                    {selected.resumeUrl ? (
                                        <a
                                            href={getCareerResumeUrl(selected.resumeUrl)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-400 underline"
                                        >
                                            {selected.resumeName || "Download Resume"}
                                        </a>
                                    ) : "Not uploaded"}
                                </p>

                                <p>
                                    <strong>LinkedIn:</strong>{" "}
                                    {selected.linkedinUrl ? (
                                        <a
                                            href={selected.linkedinUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-400 underline"
                                        >
                                            Open LinkedIn Profile
                                        </a>
                                    ) : "Not provided"}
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
