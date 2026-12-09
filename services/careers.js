
import { apiClient } from "./index";

async function careersRequest(endpoint, options = {}) {
    try {
        const response = await apiClient({
            url: `/careers${endpoint}`,
            method: options.method || "GET",
            data: options.body ? JSON.parse(options.body) : undefined,
            headers: options.headers,
        });

        const result = response.data;
        if (!result?.success) {
            throw new Error(result?.message || "Something went wrong.");
        }

        return result;
    } catch (error) {
        const message =
            error?.response?.data?.message ||
            error?.message ||
            "Something went wrong.";
        throw new Error(message);
    }
}

// Public APIs

export const getCareerJobs = (department = "All") => {
    const query =
        department !== "All"
            ? `?department=${encodeURIComponent(department)}`
            : "";

    return careersRequest(`/jobs${query}`);
};

export const getCareerJob = (id) =>
    careersRequest(`/jobs/${id}`);

export const submitCareerApplication = (data) =>
    careersRequest("/apply", {
        method: "POST",
        body: JSON.stringify(data),
    });

// Admin APIs

export const getAdminCareerJobs = () =>
    careersRequest("/admin/jobs", {
        headers: getAdminHeaders(),
    });

export const createCareerJob = (data) =>
    careersRequest("/admin/jobs", {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify(data),
    });

export const updateCareerJob = (id, data) =>
    careersRequest(`/admin/jobs/${id}`, {
        method: "PUT",
        headers: getAdminHeaders(),
        body: JSON.stringify(data),
    });

export const deleteCareerJob = (id) =>
    careersRequest(`/admin/jobs/${id}`, {
        method: "DELETE",
        headers: getAdminHeaders(),
    });

export const getCareerApplications = (params = {}) => {
    const query = new URLSearchParams(params).toString();

    return careersRequest(
        `/admin/applications${query ? `?${query}` : ""}`,
        {
            headers: getAdminHeaders(),
        }
    );
};

export const getCareerApplication = (id) =>
    careersRequest(`/admin/applications/${id}`, {
        headers: getAdminHeaders(),
    });

export const updateCareerApplicationStatus = (id, status) =>
    careersRequest(`/admin/applications/${id}/status`, {
        method: "PATCH",
        headers: getAdminHeaders(),
        body: JSON.stringify({ status }),
    });

export const deleteCareerApplication = (id) =>
    careersRequest(`/admin/applications/${id}`, {
        method: "DELETE",
        headers: getAdminHeaders(),
    });

export const getCareerEmailSettings = () =>
    careersRequest("/admin/email-settings", {
        headers: getAdminHeaders(),
    });

export const updateCareerEmailSettings = (data) =>
    careersRequest("/admin/email-settings", {
        method: "PUT",
        headers: getAdminHeaders(),
        body: JSON.stringify(data),
    });

// IMPORTANT:
// Connect this to your existing GII token storage if
// your authentication uses Bearer tokens.
// Cookie-based authentication can use credentials: include.

function getAdminHeaders() {
    return {};
}
