import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const login = async (credentials) => {
  const { data } = await apiClient.post("/auth/login", credentials);
  return data.user;
};

export const registerReseller = async (details) => {
  const { data } = await apiClient.post("/auth/register", details);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await apiClient.get("/auth/me");
  return data.user;
};

export const getAdminDashboardSummary = async () => {
  const { data } = await apiClient.get("/reports/summary");
  return data;
};

export const logout = async () => {
  const { data } = await apiClient.post("/auth/logout");
  return data;
};

export const submitContactForm = async (contactDetails) => {
  const { data } = await apiClient.post("/contact", contactDetails);
  return data;
};
