import request, { API_URL } from "./_request";

export const useGetShareholdersMeetingDate = request({
  method: "GET",
  url: `${API_URL}/directus/get-fecha-accionistas`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetSLShareholdersMeetingDate = request({
  method: "GET",
  url: `${API_URL}/directus/sl-fecha-accionistas`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetShareholdersMeetingDateById = request({
  method: "GET",
  url: `${API_URL}/directus/get-fecha-accionistas-by-id`,
  returnData: (data: any) => data?.data ?? data,
});

export const useCreateShareholdersMeetingDate = request({
  method: "POST",
  url: `${API_URL}/directus/create-fecha-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useUpdateShareholdersMeetingDate = request({
  method: "PUT",
  url: `${API_URL}/directus/update-fecha-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useDeleteShareholdersMeetingDate = request({
  method: "DELETE",
  url: `${API_URL}/directus/delete-fecha-accionista`,
  returnData: (data: any) => data?.data ?? data,
});
