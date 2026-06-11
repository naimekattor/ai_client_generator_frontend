import axios, { AxiosInstance } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// LEAD ENDPOINTS
// ============================================================

export const leadsApi = {
  create: (data: any) => apiClient.post("/leads", data),
  getAll: (page?: number, pageSize?: number, status?: string) =>
    apiClient.get("/leads", { params: { page, pageSize, status } }),
  getById: (id: string) => apiClient.get(`/leads/${id}`),
  update: (id: string, data: any) => apiClient.put(`/leads/${id}`, data),
  delete: (id: string) => apiClient.delete(`/leads/${id}`),
  queueForAudit: (id: string) => apiClient.post(`/leads/${id}/audit`),
  import: (data: any) => apiClient.post("/leads/import/bulk", data),
  getDashboard: () => apiClient.get("/leads/dashboard"),
};

// ============================================================
// AUDIT ENDPOINTS
// ============================================================

export const auditsApi = {
  getAll: () => apiClient.get("/audits"),
  getById: (id: string) => apiClient.get(`/audits/${id}`),
  regenerate: (id: string) => apiClient.post(`/audits/${id}/regenerate`),
};

// ============================================================
// EMAIL ENDPOINTS
// ============================================================

export const emailsApi = {
  getAll: (leadId?: string) => apiClient.get("/emails", { params: { leadId } }),
  generate: (data: any) => apiClient.post("/emails/generate", data),
  send: (id: string) => apiClient.post(`/emails/${id}/send`),
  simulateReply: (data: { leadId: string; classification: string; fromEmail?: string; subject?: string; body?: string }) =>
    apiClient.post("/emails/reply-simulate", data),
};

// ============================================================
// JOBS / WORKER ENDPOINTS
// ============================================================

export const jobsApi = {
  getStatus: () => apiClient.get("/jobs/status"),
  runQueue: () => apiClient.post("/jobs/run"),
};

// ============================================================
// SETTINGS ENDPOINTS
// ============================================================

export const settingsApi = {
  get: () => apiClient.get("/settings"),
  update: (data: any) => apiClient.put("/settings", data),
  testGoogleKey: () => apiClient.post("/settings/test-google-key"),
};

export default apiClient;
