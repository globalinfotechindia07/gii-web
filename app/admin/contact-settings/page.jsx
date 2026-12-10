
"use client";

import { useState } from "react";
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

import {
    MapPin,
    Phone,
    Mail,
    Clock,
    Save,
    Loader2,
    Building2,
    Share2,
} from "lucide-react";

import { getContactSettings, updateContactSettings } from "../../../services";

function ContactSettingsForm({ initialData }) {
    const queryClient = useQueryClient();

    const [form, setForm] = useState({
        address: initialData.address || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        businessHours: {
            weekdays: initialData.businessHours?.weekdays || "",
            saturday: initialData.businessHours?.saturday || "",
        },
        socialLinks: {
            youtube: initialData.socialLinks?.youtube || "",
            linkedin: initialData.socialLinks?.linkedin || "",
            instagram: initialData.socialLinks?.instagram || "",
            facebook: initialData.socialLinks?.facebook || "",
        },
    });

    const updateField = (name, value) => {
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const updateHours = (name, value) => {
        setForm((prev) => ({
            ...prev,
            businessHours: {
                ...prev.businessHours,
                [name]: value,
            },
        }));
    };

    const updateSocial = (name, value) => {
        setForm((prev) => ({
            ...prev,
            socialLinks: {
                ...prev.socialLinks,
                [name]: value,
            },
        }));
    };

    const saveMutation = useMutation({
        mutationFn: () => updateContactSettings(form),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["contactSettings"],
            });

            alert("Contact settings updated successfully!");
        },

        onError: (error) => {
            alert(
                error.response?.data?.message ||
                "Unable to update contact settings."
            );
        },
    });

    const inputClass =
        "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10";

    const fields = [
        {
            label: "Company Address",
            icon: MapPin,
            name: "address",
            type: "textarea",
            placeholder: "Enter company address",
            fullWidth: true,
        },
        {
            label: "Phone Number",
            icon: Phone,
            name: "phone",
            type: "tel",
            placeholder: "Enter phone number",
        },
        {
            label: "Email Address",
            icon: Mail,
            name: "email",
            type: "email",
            placeholder: "Enter email address",
        },
    ];

    return (
        <div className="w-full min-w-0 space-y-6 sm:space-y-7 lg:space-y-8">

            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Building2 size={21} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl lg:text-3xl">
                                Contact Settings
                            </h1>

                            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                                Manage your website contact information.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Contact Information */}
            <section className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">

                <div className="mb-6 border-b border-slate-100 pb-5">
                    <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                        Contact Information
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        Update your company&apos;s address and contact details.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">

                    {fields.map((field) => {
                        const Icon = field.icon;

                        return (
                            <div
                                key={field.name}
                                className={
                                    field.fullWidth
                                        ? "sm:col-span-2"
                                        : "min-w-0"
                                }
                            >
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <Icon
                                        size={17}
                                        className="shrink-0 text-blue-600"
                                    />
                                    {field.label}
                                </label>

                                {field.type === "textarea" ? (
                                    <textarea
                                        rows={4}
                                        className={`${inputClass} resize-y`}
                                        placeholder={field.placeholder}
                                        value={form[field.name]}
                                        onChange={(e) =>
                                            updateField(
                                                field.name,
                                                e.target.value
                                            )
                                        }
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        className={inputClass}
                                        placeholder={field.placeholder}
                                        value={form[field.name]}
                                        onChange={(e) =>
                                            updateField(
                                                field.name,
                                                e.target.value
                                            )
                                        }
                                    />
                                )}
                            </div>
                        );
                    })}

                </div>
            </section>

            {/* Business Hours */}
            <section className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">

                <div className="mb-6 border-b border-slate-100 pb-5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                        <Clock size={19} className="text-blue-600" />
                        Business Hours
                    </h2>

                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        Set your company&apos;s working hours.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">

                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Monday - Friday
                        </label>

                        <input
                            type="text"
                            className={inputClass}
                            value={form.businessHours.weekdays}
                            placeholder="Monday - Friday: 9:00 AM - 7:00 PM"
                            onChange={(e) =>
                                updateHours("weekdays", e.target.value)
                            }
                        />
                    </div>

                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Saturday
                        </label>

                        <input
                            type="text"
                            className={inputClass}
                            value={form.businessHours.saturday}
                            placeholder="Saturday: 9:00 AM - 5:00 PM"
                            onChange={(e) =>
                                updateHours("saturday", e.target.value)
                            }
                        />
                    </div>

                </div>
            </section>

            {/* Social Media Links */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="mb-5">
                    <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                        <Share2 size={19} className="text-blue-600" />
                        Social Media Links
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        Links added here will be connected to the YouTube, LinkedIn, Instagram, and Facebook icons in the website footer.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            YouTube URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.socialLinks.youtube}
                            placeholder="https://www.youtube.com/@globalinfotechindia"
                            onChange={(e) => updateSocial("youtube", e.target.value)}
                        />
                    </div>
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            LinkedIn URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.socialLinks.linkedin}
                            placeholder="https://www.linkedin.com/company/global-infotech-india"
                            onChange={(e) => updateSocial("linkedin", e.target.value)}
                        />
                    </div>
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Instagram URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.socialLinks.instagram}
                            placeholder="https://www.instagram.com/globalinfotechindia"
                            onChange={(e) => updateSocial("instagram", e.target.value)}
                        />
                    </div>
                    <div className="min-w-0">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Facebook URL
                        </label>
                        <input
                            type="url"
                            className={inputClass}
                            value={form.socialLinks.facebook}
                            placeholder="https://www.facebook.com/globalinfotechindia"
                            onChange={(e) => updateSocial("facebook", e.target.value)}
                        />
                    </div>
                </div>
            </section>

            {/* Save Button */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">

                <button
                    type="button"
                    onClick={() => saveMutation.mutate()}
                    disabled={saveMutation.isPending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                    {saveMutation.isPending ? (
                        <>
                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={17} />
                            Save Changes
                        </>
                    )}
                </button>

            </div>
        </div>
    );
}

export default function ContactSettingsPage() {
    const {
        data,
        isLoading,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["contactSettings"],
        queryFn: getContactSettings,
    });

    if (isLoading) {
        return (
            <div className="flex min-h-[300px] w-full items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-slate-500">
                    <Loader2
                        size={20}
                        className="animate-spin text-blue-600"
                    />
                    Loading contact settings...
                </div>
            </div>
        );
    }

    if (isError || !data?.data) {
        return (
            <div className="w-full rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                <p>
                    {error?.response?.data?.message ||
                        "Unable to load contact settings. Please try again."}
                </p>

                <button
                    onClick={() => refetch()}
                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <ContactSettingsForm
            key={data.data._id || "contact-settings"}
            initialData={data.data}
        />
    );
}
