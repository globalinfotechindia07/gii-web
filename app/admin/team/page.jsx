
"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getTeamMembers,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    uploadTeamImage,
    getTeamImageUrl,
} from "../../../services";

import {
    Plus, Pencil, Trash2, X, Save, Upload, Users,
} from "lucide-react";

const emptyForm = {
    section: "LEADERSHIP",
    name: "",
    role: "",
    designation: "",
    bio: "",
    image: "",
    initials: "",
    sortOrder: 0,
    isPublished: true,
};

export default function TeamAdminPage() {
    const queryClient = useQueryClient();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [preview, setPreview] = useState("");
    const [filter, setFilter] = useState("ALL");

    const { data, isLoading, isError } = useQuery({
        queryKey: ["adminTeam"],
        queryFn: getTeamMembers,
    });

    const members = data?.data || [];

    const refresh = () => {
        queryClient.invalidateQueries({ queryKey: ["adminTeam"] });
        queryClient.invalidateQueries({ queryKey: ["publicLeadership"] });
        queryClient.invalidateQueries({ queryKey: ["publicExperts"] });
    };

    const saveMutation = useMutation({
        mutationFn: async () => {
            let image = form.image;

            if (imageFile) {
                const uploaded = await uploadTeamImage(imageFile);
                image = uploaded?.data?.imageUrl || "";
            }

            const payload = {
                ...form,
                image,
                initials:
                    form.initials ||
                    form.name
                        .split(" ")
                        .filter(Boolean)
                        .map((word) => word[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase(),
                sortOrder: Number(form.sortOrder) || 0,
            };

            if (editingId) {
                return updateTeamMember({ id: editingId, ...payload });
            }

            return addTeamMember(payload);
        },
        onSuccess: () => {
            refresh();
            closeForm();
            alert("Team member saved successfully!");
        },
        onError: (error) => {
            alert(
                error.response?.data?.message ||
                error.message ||
                "Unable to save team member."
            );
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteTeamMember,
        onSuccess: () => {
            refresh();
            alert("Team member deleted successfully!");
        },
        onError: (error) => {
            alert(error.response?.data?.message || "Unable to delete member.");
        },
    });

    const closeForm = () => {
        setForm(emptyForm);
        setImageFile(null);
        setPreview("");
        setEditingId(null);
        setShowForm(false);
    };

    const startAdd = () => {
        closeForm();
        setShowForm(true);
    };

    const startEdit = (member) => {
        setForm({
            section: member.section,
            name: member.name || "",
            role: member.role || "",
            designation: member.designation || "",
            bio: member.bio || "",
            image: member.image || "",
            initials: member.initials || "",
            sortOrder: member.sortOrder ?? 0,
            isPublished: member.isPublished ?? true,
        });

        setImageFile(null);
        setPreview(getTeamImageUrl(member.image));
        setEditingId(member._id);
        setShowForm(true);
    };

    const handleImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            alert("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must be 5 MB or smaller.");
            e.target.value = "";
            return;
        }

        setImageFile(file);
        setPreview(URL.createObjectURL(file));
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const filteredMembers = members.filter(
        (member) => filter === "ALL" || member.section === filter
    );

    if (isLoading) return <div className="p-8">Loading team members...</div>;
    if (isError) return <div className="p-8 text-red-600">Unable to load team members.</div>;

    return (
        <div className="w-full space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Team Management</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage leadership and expert team profiles displayed on your website.
                    </p>
                </div>

                <button
                    onClick={startAdd}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    <Plus size={18} /> Add Member
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {[
                    ["ALL", "All Members"],
                    ["LEADERSHIP", "Leadership"],
                    ["EXPERT", "Expert Team"],
                ].map(([value, label]) => (
                    <button
                        key={value}
                        onClick={() => setFilter(value)}
                        className={`rounded-lg px-4 py-2 text-sm font-semibold ${filter === value
                            ? "bg-blue-600 text-white"
                            : "border border-slate-200 bg-white text-slate-600"
                            }`}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {showForm && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-slate-900">
                            {editingId ? "Edit Team Member" : "Add Team Member"}
                        </h2>
                        <button onClick={closeForm} type="button">
                            <X />
                        </button>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            saveMutation.mutate();
                        }}
                        className="grid grid-cols-1 gap-5 md:grid-cols-2"
                    >
                        <div>
                            <label className="mb-2 block text-sm font-semibold">Team Section</label>
                            <select
                                className={inputClass}
                                value={form.section}
                                onChange={(e) =>
                                    setForm({ ...form, section: e.target.value })
                                }
                            >
                                <option value="LEADERSHIP">Our Leadership</option>
                                <option value="EXPERT">Meet Our Expert Team</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">Display Order</label>
                            <input
                                type="number"
                                min="0"
                                className={inputClass}
                                value={form.sortOrder}
                                onChange={(e) =>
                                    setForm({ ...form, sortOrder: Number(e.target.value) })
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">Full Name</label>
                            <input
                                required
                                className={inputClass}
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                placeholder="Enter full name"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">Role / Department</label>
                            <input
                                required
                                list="team-role-options"
                                className={inputClass}
                                value={form.role}
                                onChange={(e) => setForm({ ...form, role: e.target.value })}
                                placeholder="e.g. Our Leadership, Engineering, Design"
                            />
                            <datalist id="team-role-options">
                                <option value="Our Leadership" />
                                <option value="Director & Co-Founder" />
                                <option value="Engineering" />
                                <option value="Mobile Engineering" />
                                <option value="Design" />
                                <option value="Operations & Delivery" />
                                <option value="Growth & Sales" />
                            </datalist>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">Designation</label>
                            <input
                                required
                                list="team-designation-options"
                                className={inputClass}
                                value={form.designation}
                                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                                placeholder="e.g. Director & Co-Founder, Team Lead"
                            />
                            <datalist id="team-designation-options">
                                <option value="Director & Co-Founder" />
                                <option value="Director & Technology Lead" />
                                <option value="Operations & Delivery Lead" />
                                <option value="Team Lead" />
                                <option value="Full-Stack Engineer" />
                                <option value="Flutter Developer" />
                                <option value="UI/UX Product Designer" />
                            </datalist>
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold">Profile Photo</label>
                            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5">
                                <div className="flex flex-col items-center gap-4">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Profile preview"
                                            className="h-32 w-32 rounded-full border-2 border-blue-500 object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                            <Users size={32} />
                                        </div>
                                    )}

                                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
                                        <Upload size={16} />
                                        Upload Profile Photo
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={handleImage}
                                        />
                                    </label>

                                    <p className="text-xs text-slate-500">
                                        JPG, PNG or WEBP · Maximum 5 MB
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="md:col-span-2">
                            <label className="mb-2 block text-sm font-semibold">Bio / Description</label>
                            <textarea
                                required
                                rows={4}
                                className={inputClass}
                                value={form.bio}
                                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                                placeholder="Write a short professional bio"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="flex items-center gap-2 text-sm font-medium">
                                <input
                                    type="checkbox"
                                    checked={form.isPublished}
                                    onChange={(e) =>
                                        setForm({ ...form, isPublished: e.target.checked })
                                    }
                                />
                                Publish on website
                            </label>
                        </div>

                        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end md:col-span-2">
                            <button
                                type="button"
                                onClick={closeForm}
                                className="rounded-xl border px-5 py-3 text-sm font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saveMutation.isPending}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                <Save size={17} />
                                {saveMutation.isPending ? "Saving..." : "Save Member"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b p-5 font-bold text-slate-900">
                    Team Members ({filteredMembers.length})
                </div>

                {filteredMembers.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                        No team members found.
                    </p>
                ) : (
                    <div className="divide-y">
                        {filteredMembers.map((member) => (
                            <div
                                key={member._id}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 items-center gap-4">
                                    {member.image ? (
                                        <img
                                            src={getTeamImageUrl(member.image)}
                                            alt={member.name}
                                            className="h-16 w-16 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
                                            {member.initials || member.name.slice(0, 2).toUpperCase()}
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-slate-900">{member.name}</h3>
                                        <p className="text-sm text-slate-500">
                                            {member.designation ? `${member.designation} · ${member.role}` : member.role}
                                        </p>
                                        <p className="text-xs text-blue-600">
                                            {member.section === "LEADERSHIP" ? "Leadership" : "Expert Team"}
                                            {" · "}
                                            {member.isPublished ? "Published" : "Draft"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => startEdit(member)}
                                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                                    >
                                        <Pencil size={16} /> Edit
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (window.confirm(`Delete ${member.name}?`)) {
                                                deleteMutation.mutate(member._id);
                                            }
                                        }}
                                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600"
                                    >
                                        <Trash2 size={16} /> Delete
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