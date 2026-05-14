import request, { API_URL } from "./_request";

export const useGetRequestChanges = request({
  method: "GET",
  url: `${API_URL}/users/get-request-changes`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetRequestChangesForExport = request({
  method: "GET",
  url: `${API_URL}/users/get-request-changes`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetRequestChangesById = request({
  method: "GET",
  url: `${API_URL}/users/get-request-change-by-id`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetUsers = request({
  method: "GET",
  url: `${API_URL}/users/get-users`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetAdminReports = request({
  method: "GET",
  url: `${API_URL}/users/admin-reports`,
  returnData: (data: any) => data?.data ?? data,
});
export const useGetAllAdminReports = request({
  method: "GET",
  url: `${API_URL}/users/admin-reports`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetAllUsers = request({
  method: "GET",
  url: `${API_URL}/users/get-users`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetUserById = request({
  method: "GET",
  url: `${API_URL}/users/get-user-by-id`,
  returnData: (data: any) => data?.data ?? data,
});

export const useCreateUser = request({
  method: "POST",
  url: `${API_URL}/users/create-user`,
  returnData: (data: any) => data?.data ?? data,
});

export const useUpdateUser = request({
  method: "PUT",
  url: `${API_URL}/users/update-user`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetUserDataAdmin = request({
  method: "GET",
  url: `${API_URL}/users/get-user-data-admin`,
  returnData: (data: any) => data?.data ?? data,
});

export const useUpdateUserDataAdmin = request({
  method: "PUT",
  url: `${API_URL}/users/update-user-data-admin`,
  returnData: (data: any) => data?.data ?? data,
});

export const useSkipReminders = request({
  method: "GET",
  url: `${API_URL}/users/skip-reminder`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetConsultaApoderado = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-apoderado`,
  returnData: (data: any) => data?.data ?? data,
});
