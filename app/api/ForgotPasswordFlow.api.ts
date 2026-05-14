import request, { API_URL } from "./_request";

export const useVerifyRutRecoveryPassword = request({
  method: "GET",
  url: `${API_URL}/users/verify-rut-recovery-password`,
});

export const useCallbackRecoveryPassword = request({
  method: "POST",
  url: `${API_URL}/users/callback-recovery-password`,
});

export const useVerifyOTPRecoveryPassword = request({
  method: "GET",
  url: `${API_URL}/users/verify-recovery-password`,
});

export const useResetPassword = request({
  method: "POST",
  url: `${API_URL}/users/reset-password`,
});

export const useResetAdminPassword = request({
  method: "POST",
  url: `${API_URL}/users/change-password-admin`,
});
