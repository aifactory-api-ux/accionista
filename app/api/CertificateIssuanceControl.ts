import request, { API_URL } from "./_request";

export const useGetControlEmisionCertificados = request({
  method: "GET",
  url: `${API_URL}/directus/get-control-emision-certificados`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetControlEmisionCertificadosById = request({
  method: "GET",
  url: `${API_URL}/directus/get-control-emision-certificados-by-id`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostControlEmisionCertificados = request({
  method: "POST",
  url: `${API_URL}/directus/control-emision-certificados`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePutControlEmisionCertificados = request({
  method: "PUT",
  url: `${API_URL}/directus/update-control-emision-certificados`,
  returnData: (data: any) => data?.data ?? data,
});

export const useDeleteControlEmisionCertificados = request({
  method: "DELETE",
  url: `${API_URL}/directus/delete-control-emision-certificados`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetCompanies = request({
  method: "GET",
  url: `${API_URL}/directus/get-empresas`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostUploadMassiveControlEmisionCertificados = request({
  method: "POST",
  url: `${API_URL}/directus/upload-control-emision-certificados-file`,
  returnData: (data: any) => data?.data ?? data,
});
