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
    if (["post", "put", "patch", "delete"].includes(method) && !url.includes("/auth/") && !url.includes("/notifications/") && !url.includes("/visitor-chat/") && !url.includes("/chat/")) {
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

export const updateContactSettings = async (payload) =>
  (await apiClient.put("/contact/admin/settings", payload)).data;

export const getMarketplaceProductImageBlob = async (productId) =>
  (await apiClient.get(`/reseller/marketplace/products/${productId}/image`, { responseType: "blob" })).data;

// Hero Section API
export const getHeroContent = async () =>
  (await apiClient.get("/hero")).data;

export const updateHeroContent = async (payload) =>
  (await apiClient.put("/hero/admin", payload)).data;

// Testimonials API
export const getTestimonials = async () =>
  (await apiClient.get("/testimonials")).data;

export const updateTestimonials = async (payload) =>
  (await apiClient.put("/testimonials/admin", payload)).data;

// FAQ API
export const getFaqs = async () =>
  (await apiClient.get("/faqs")).data;

export const updateFaqs = async (payload) =>
  (await apiClient.put("/faqs/admin", payload)).data;

// Landing Why Choose Us & Partners API
export const getWhyChooseUs = async () =>
  (await apiClient.get("/landing/why-choose-us")).data;

export const updateWhyChooseUs = async (payload) =>
  (await apiClient.put("/landing/admin/why-choose-us", payload)).data;

export const getPartnersSection = async () =>
  (await apiClient.get("/landing/partners")).data;

export const updatePartnersSection = async (payload) =>
  (await apiClient.put("/landing/admin/partners", payload)).data;

export const uploadLandingImage = async (file) => {
  if (!(file instanceof File)) {
    throw new Error("Please select a valid image file.");
  }
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiClient.post("/landing/admin/upload", formData, {
    headers: { "Content-Type": undefined },
  });
  return response.data;
};

export const getLandingImageUrl = (image) => {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  const baseURL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL || "";
  const backendOrigin = baseURL.replace(/\/api\/?$/, "");
  return image.startsWith("/uploads/") ? `${backendOrigin}${image}` : image;
};

// Legal Pages API (Privacy Policy & Terms & Conditions)
export const getPrivacyPolicy = async () =>
  (await apiClient.get("/legal/privacy")).data;

export const updatePrivacyPolicy = async (payload) =>
  (await apiClient.put("/legal/admin/privacy", payload)).data;

export const getTermsConditions = async () =>
  (await apiClient.get("/legal/terms")).data;

export const updateTermsConditions = async (payload) =>
  (await apiClient.put("/legal/admin/terms", payload)).data;

// Public Visitor Live Chat API
export const startVisitorChatSession = async (payload) =>
  (await apiClient.post("/visitor-chat/session", payload)).data;

export const getVisitorChatMessages = async (sessionId) =>
  (await apiClient.get("/visitor-chat/messages", { params: { sessionId } })).data;

export const sendVisitorChatMessage = async (payload) =>
  (await apiClient.post("/visitor-chat/messages", payload)).data;

export const getAdminVisitorSessions = async (q) =>
  (await apiClient.get("/visitor-chat/admin/sessions", { params: q ? { q } : undefined })).data;

export const getAdminVisitorMessages = async (sessionId) =>
  (await apiClient.get("/visitor-chat/admin/messages", { params: { sessionId } })).data;

export const sendAdminVisitorReply = async (payload) =>
  (await apiClient.post("/visitor-chat/admin/messages", payload)).data;


export const getPortfolioProjects = async () =>
  (await apiClient.get("/portfolio")).data;

export const getPortfolioProjectBySlug = async (slug) =>
  (await apiClient.get(`/portfolio/slug/${slug}`)).data;

export const getAdminPortfolioProjects = async () =>
  (await apiClient.get("/portfolio/admin")).data;

export const addPortfolioProject = async (payload) =>
  (await apiClient.post("/portfolio/admin", payload)).data;

export const updatePortfolioProject = async ({ id, ...payload }) =>
  (await apiClient.put(`/portfolio/admin/${id}`, payload)).data;

export const deletePortfolioProject = async (id) =>
  (await apiClient.delete(`/portfolio/admin/${id}`)).data;



export const uploadPortfolioImage = async (file) => {
  if (!(file instanceof File)) {
    throw new Error("Please select a valid image file.");
  }

  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await apiClient.post(
      "/portfolio/admin/upload",
      formData,
      {
        headers: {
          "Content-Type": undefined,
        },
      }
    );

    console.log("Portfolio upload response:", response.data);

    return response.data;
  } catch (error) {
    console.error("Upload status:", error.response?.status);
    console.error("Upload response:", error.response?.data);
    console.error("Upload error:", error.message);

    throw error;
  }
};


export const getPortfolioImageUrl = (image) => {
  if (!image) return "";

  // External image URL
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  const baseURL =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "";

  const backendOrigin = baseURL.replace(/\/api\/?$/, "");

  // Uploaded backend images
  if (image.startsWith("/uploads/")) {
    return `${backendOrigin}${image}`;
  }

  // Frontend public folder images
  return image;
};


export const getTeamMembers = async () =>
  (await apiClient.get("/team/admin")).data;

export const getPublicLeadership = async () =>
  (await apiClient.get("/team/leadership")).data;

export const getPublicExperts = async () =>
  (await apiClient.get("/team/experts")).data;

export const addTeamMember = async (payload) =>
  (await apiClient.post("/team/admin", payload)).data;

export const updateTeamMember = async ({ id, ...payload }) =>
  (await apiClient.put(`/team/admin/${id}`, payload)).data;

export const deleteTeamMember = async (id) =>
  (await apiClient.delete(`/team/admin/${id}`)).data;

export const uploadTeamImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await apiClient.post(
    "/team/admin/upload",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );

  return response.data;
};

export const getTeamImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) return image;

  const baseURL =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "";

  const backendOrigin = baseURL.replace(/\/api\/?$/, "");

  return image.startsWith("/uploads/")
    ? `${backendOrigin}${image}`
    : image;
};

