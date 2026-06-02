import request, { API_URL } from "./_request";

export const useAuthenticate = request({
  method: "POST",
  url: `${API_URL}/users/authenticate`,
});

export const useAdminAuthenticate = request({
  method: "POST",
  url: `${API_URL}/users/admin-authenticate `,
});

export const useRefreshToken = request({
  method: "POST",
  url: `${API_URL}/users/refresh`,
});

export const useVerifyAdminSecret = request({
  method: "POST",
  url: `${API_URL}/users/verify-secret`,
});

export const useResetPasswordAdmin = request({
  method: "POST",
  url: `${API_URL}/users/reset-password-admin`,
});

export const useResetPasswordSelf = request({
  method: "POST",
  url: `${API_URL}/users/reset-password-self`,
});

export const useVerifyAuditorToken = request({
  method: "POST",
  url: `${API_URL}/users/verify-auditor-token`,
});

export const useAuditorAuthenticate = request({
  method: "POST",
  url: `${API_URL}/users/auditor-authenticate`,
});

export const useGenerateAuditorToken = request({
  method: "POST",
  url: `${API_URL}/users/generate-auditor-token`,
});
