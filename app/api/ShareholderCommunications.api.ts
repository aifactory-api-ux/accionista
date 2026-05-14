import request, { API_URL } from "./_request";

export const useGetShareholderCommunications = request({
  method: "GET",
  url: `${API_URL}/directus/get-comunicaciones`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetPopulateCompanies = request({
  method: "GET",
  url: `${API_URL}/functions/populate-empresas`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetComunications = request({
  method: "GET",
  url: `${API_URL}/directus/get-comunicaciones`,
  returnData: (data: any) => data?.data ?? data,
});

export const useSLComunications = request({
  method: "GET",
  url: `${API_URL}/directus/sl-comunicaciones`,
  returnData: (data: any) => data?.data ?? data,
});

export const useSLComunicationsOnlyFile = request({
  method: "GET",
  url: `${API_URL}/directus/sl-comunicaciones`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetComunicationById = request({
  method: "GET",
  url: `${API_URL}/directus/get-comunicacion-by-id`,
  returnData: (data: any) => data?.data ?? data,
});

export const useCreateComunication = request({
  method: "POST",
  url: `${API_URL}/directus/create-comunicacion`,
  returnData: (data: any) => data?.data ?? data,
});

export const useUpdateComunication = request({
  method: "PUT",
  url: `${API_URL}/directus/update-comunicacion`,
  returnData: (data: any) => data?.data ?? data,
});

export const useDeleteComunication = request({
  method: "DELETE",
  url: `${API_URL}/directus/delete-comunicacion`,
  returnData: (data: any) => data?.data ?? data,
});
