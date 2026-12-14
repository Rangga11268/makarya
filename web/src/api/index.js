import api from "./axiosInstance";

export const authApi = {
  login: (data) => api.post("/auth/login", data),
  registerMhs: (data) => api.post("/auth/register/mahasiswa", data),
  registerUmkm: (data) => api.post("/auth/register/umkm", data),
  verifyOtp: (data) => api.post("/auth/verify-otp", data),
  resendOtp: (data) => api.post("/auth/resend-otp", data),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
  googleAuth: (data) => api.post("/auth/google", data),
  getMe: () => api.get("/auth/me"),
  updateProfile: (data) => api.patch("/auth/profile", data),
  getKtmRequests: () => api.get("/auth/admin/ktm-requests"),
  reviewKtmRequest: (userId, data) =>
    api.post(`/auth/admin/ktm-requests/${userId}/review`, data),
};

export const projectApi = {
  create: (data) => api.post("/projects", data),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  browse: (params) => api.get("/projects", { params }),
  getAll: (params) => api.get("/projects", { params }),
  getDetail: (id) => api.get(`/projects/${id}`),
  getById: (id) => api.get(`/projects/${id}`),
  getMyProjects: () => api.get("/projects/my-projects"),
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
  submit: (data) => api.post("/proposals", data),
  getMyProposals: () => api.get("/proposals/my"),
  getByProject: (projectId) => api.get(`/proposals/project/${projectId}`),
  accept: (id) => api.patch(`/proposals/${id}/accept`),
  reject: (id) => api.patch(`/proposals/${id}/reject`),
  resign: (id, data) => api.post(`/proposals/${id}/resign`, data),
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

export const walletApi = {
  getMe: () => api.get("/wallet/me"),
  getHistory: () => api.get("/wallet/history"),
  topUp: (nominal) => api.post("/wallet/topup", { nominal }),
  requestTopUp: (data) => api.post("/wallet/topup", data),
  syncStatus: (orderId) => api.post(`/wallet/sync-status/${orderId}`),
  getMidtransConfig: () => api.get("/wallet/config"),
  withdraw: (data) => api.post("/wallet/withdraw", data),
};

export const escrowApi = {
  getByProject: (projectId) => api.get(`/wallet/escrow/project/${projectId}`),
};

export const ratingApi = {
  giveRating: (data) => api.post("/ratings", data),
  getByUser: (userId) => api.get(`/ratings/user/${userId}`),
  getByProject: (projectId) => api.get(`/ratings/project/${projectId}`),
};

export const disputeApi = {
  fileDispute: (data) => api.post("/disputes", data),
  getAll: () => api.get("/disputes"),
  resolve: (id, data) => api.patch(`/disputes/${id}/resolve`, data),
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
  editMessage: (messageId, data) =>
    api.patch(`/chat/messages/${messageId}`, data),
  deleteMessage: (messageId) => api.delete(`/chat/messages/${messageId}`),
  togglePinMessage: (messageId) => api.post(`/chat/messages/${messageId}/pin`),
  deleteConversation: (projectId, partnerId = null) =>
    api.delete(`/chat/project/${projectId}/conversations`, {
      params: partnerId ? { partner_id: partnerId } : {},
    }),
  deleteGroupRoom: (projectId) =>
    api.delete(`/chat/project/${projectId}/group`),
  markRead: (projectId) => api.patch(`/chat/project/${projectId}/read`),
  respondToOffer: (messageId, action) =>
    api.post(`/chat/offer/${messageId}/respond`, { action }),
};

export const talentApi = {
  getTalents: (params) => api.get("/talents", { params }),
  getTalentDetail: (id) => api.get(`/talents/${id}`),
  inviteTalent: (id, data) => api.post(`/talents/${id}/invite`, data),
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
  const isHttps = window.location.protocol === "https:";
  const wsProto = isHttps ? "wss:" : "ws:";
  const host =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "localhost:8000"
      : window.location.host;
  return `${wsProto}//${host}/v1/chat/ws/project/${projectId}?token=${token}`;
};

export const getUserChatWsUrl = (token) => {
  const isHttps = window.location.protocol === "https:";
  const wsProto = isHttps ? "wss:" : "ws:";
  const host =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
      ? "localhost:8000"
      : window.location.host;
  return `${wsProto}//${host}/v1/chat/ws/user?token=${token}`;
};
