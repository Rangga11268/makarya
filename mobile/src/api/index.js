import { Platform } from "react-native";
import Constants from "expo-constants";
import api from "./axiosInstance";

export const authApi = {
  login: (data) => api.post("/auth/login", data),
  registerUmkm: (data) => api.post("/auth/register/umkm", data),
  registerMhs: (data) => api.post("/auth/register/mahasiswa", data),
  verifyOtp: (data) => api.post("/auth/verify-otp", data),
  resendOtp: (data) => api.post("/auth/resend-otp", data),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
  googleAuth: (data) => api.post("/auth/google", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.patch("/auth/profile", data),
  submitKtm: (data) => api.post("/auth/me/ktm", data),
  refreshToken: (refreshToken) =>
    api.post("/auth/refresh", { refresh_token: refreshToken }),
};

export const projectApi = {
  create: (data) => api.post("/projects", data),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  browse: (params) => api.get("/projects", { params }),
  getAll: (params) => api.get("/projects", { params }),
  getDetail: (id) => api.get(`/projects/${id}`),
  getMyProjects: (params) => api.get("/projects/my-projects", { params }),
  updateStatus: (id, data) => api.patch(`/projects/${id}/status`, data),
  reopen: (id, data) => api.post(`/projects/${id}/reopen`, data),
  terminateAndCancel: (id, data) =>
    api.post(`/projects/${id}/terminate-and-cancel`, data),
  getMilestones: (projectId) => api.get(`/projects/${projectId}/milestones`),
  updateMilestones: (projectId, data) =>
    api.put(`/projects/${projectId}/milestones`, data),
  getContractPdf: (id) =>
    api.get(`/projects/${id}/contract-pdf`, { responseType: "blob" }),
};

export const proposalApi = {
  getByProject: (projectId) => api.get(`/proposals/project/${projectId}`),
  getMyProposals: () => api.get("/proposals/my"),
  submit: (data) => api.post("/proposals", data),
  accept: (id) => api.patch(`/proposals/${id}/accept`),
  reject: (id) => api.patch(`/proposals/${id}/reject`),
  resign: (id, data) => api.post(`/proposals/${id}/resign`, data),
};

export const walletApi = {
  getMe: () => api.get("/wallet/me"),
  getHistory: () => api.get("/wallet/history"),
  topUp: (nominal) => api.post("/wallet/topup", { nominal }),
  requestTopUp: (data) => api.post("/wallet/topup", data),
  syncStatus: (orderId) => api.post(`/wallet/sync-status/${orderId}`),
  getMidtransConfig: () => api.get("/wallet/config"),
  withdraw: (data) => api.post("/wallet/withdraw", data),
};

export const submissionApi = {
  submitWork: (data) => api.post("/submissions", data),
  getByProject: (projectId) => api.get(`/submissions/project/${projectId}`),
  getAllByProject: (projectId) =>
    api.get(`/submissions/project/${projectId}/all`),
  approve: (id) => api.patch(`/submissions/${id}/approve`),
  requestRevision: (id, data) =>
    api.patch(`/submissions/${id}/request-revision`, data),
};

export const ratingApi = {
  create: (data) => api.post("/ratings", data),
  giveRating: (data) => api.post("/ratings", data),
  getByUser: (userId) => api.get(`/ratings/user/${userId}`),
  getByProject: (projectId) => api.get(`/ratings/project/${projectId}`),
};

export const chatApi = {
  getConversations: () => api.get("/chat/conversations"),
  getProjectRoster: (projectId) =>
    api.get(`/chat/projects/${projectId}/roster`),
  getMessages: (projectId, partnerId = null) =>
    api.get(`/chat/project/${projectId}/messages`, {
      params: partnerId ? { partner_id: partnerId } : {},
    }),
  sendMessage: (projectId, data) =>
    api.post(`/chat/project/${projectId}/messages`, data),
  markRead: (projectId) => api.patch(`/chat/project/${projectId}/read`),
  respondToOffer: (messageId, action) =>
    api.post(`/chat/offer/${messageId}/respond`, { action }),
  editMessage: (messageId, message) =>
    api.patch(`/chat/messages/${messageId}`, { message }),
  deleteMessage: (messageId) => api.delete(`/chat/messages/${messageId}`),
  togglePinMessage: (messageId) => api.post(`/chat/messages/${messageId}/pin`),
  deleteConversation: (projectId, partnerId) =>
    api.delete(`/chat/project/${projectId}/conversations`, {
      params: { partner_id: partnerId },
    }),
  deleteGroupRoom: (projectId) =>
    api.delete(`/chat/project/${projectId}/group`),
};

export const talentApi = {
  getTalents: (params) => api.get("/talents", { params }),
  getTalentDetail: (id) => api.get(`/talents/${id}`),
};

export const notificationApi = {
  getMyNotifications: (params) => api.get("/notifications", { params }),
  markAllAsRead: () => api.patch("/notifications/read-all"),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
};

export const certificateApi = {
  getMy: () => api.get("/certificates/my"),
  getByProject: (projectId) => api.get(`/certificates/project/${projectId}`),
  toggleShowcase: (id, data) =>
    api.patch(`/certificates/${id}/toggle-showcase`, data),
  verify: (credentialId) => api.get(`/certificates/verify/${credentialId}`),
  getUserShowcase: (userId) => api.get(`/certificates/user/${userId}/showcase`),
};

export const getChatWsUrl = (projectId, token) => {
  let host = Platform.OS === "android" ? "10.0.2.2:8000" : "localhost:8000";
  const debuggerHost =
    Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
  if (debuggerHost) {
    const ip = debuggerHost.split(":")[0];
    if (ip && ip !== "localhost" && ip !== "127.0.0.1") {
      host = `${ip}:8000`;
    }
  }
  return `ws://${host}/v1/chat/ws/project/${projectId}?token=${token}`;
};
