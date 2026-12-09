import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const emitToast = (message, type = "success") => {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(new CustomEvent("gii:toast", { detail: { message, type } }));
};

apiClient.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || "").toLowerCase();
    const url = response.config?.url || "";
    if (["post", "put", "patch", "delete"].includes(method) && !url.includes("/auth/") && !url.includes("/notifications/")) {
      const defaults = {
        post: "Saved successfully.",
        put: "Updated successfully.",
        patch: "Updated successfully.",
        delete: "Deleted successfully.",
      };
      const msg = response.data?.message || defaults[method];
      if (msg) emitToast(msg, "success");
    }
    return response;
  },
  (error) => {
    const method = (error.config?.method || "").toLowerCase();
    const url = error.config?.url || "";
    if (["post", "put", "patch", "delete"].includes(method) && !url.includes("/auth/")) {
      const msg = error?.response?.data?.message || error?.message || "Something went wrong.";
      emitToast(msg, "error");
    }
    return Promise.reject(error);
  }
);

export const apiGet = async (path, params) => (await apiClient.get(path, { params })).data;
export const apiPost = async (path, body) => (await apiClient.post(path, body)).data;
export const apiPut = async (path, body) => (await apiClient.put(path, body)).data;
export const apiPatch = async (path, body) => (await apiClient.patch(path, body)).data;
export const apiDelete = async (path) => (await apiClient.delete(path)).data;

export const login = async (credentials) => (await apiClient.post("/auth/login", credentials)).data.user;
export const registerReseller = async (details) => (await apiClient.post("/auth/register", details)).data;
export const verifyResellerOtp = async (details) =>
  (await apiClient.post("/auth/verify-otp", details)).data;

export const resendResellerOtp = async (details) =>
  (await apiClient.post("/auth/resend-otp", details)).data;
export const getCurrentUser = async () => (await apiClient.get("/auth/me")).data.user;
export const logout = async () => (await apiClient.post("/auth/logout")).data;

export const getAdminDashboardSummary = async () => (await apiClient.get("/reports/summary")).data;
export const getResellerDashboard = async () => (await apiClient.get("/reseller/dashboard")).data;
export const getResellerProfile = async () => (await apiClient.get("/reseller/profile")).data.profile;
export const updateResellerProfile = async (profile) => (await apiClient.put("/reseller/profile", profile)).data.profile;
export const apiUpload = async (path, formData) => (await apiClient.post(path, formData, { headers: { "Content-Type": "multipart/form-data", }, })).data;
export const apiUploadPut = async (path, formData) => (await apiClient.put(path, formData, { headers: { "Content-Type": "multipart/form-data", }, })).data;
export const downloadFile = async (path, filename) => {
  const response = await apiClient.get(path, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "download";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
export const submitContactForm = async (contactDetails) => (await apiClient.post("/contact", contactDetails)).data;
// Contact Settings API
export const getContactSettings = async () =>
  (await apiClient.get("/contact/settings")).data;