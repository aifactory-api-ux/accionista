import request, { API_URL } from "./_request";

export const useCreateInformeSovos = request({
  method: "POST",
  url: `${API_URL}/directus/create-informe-sovos`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetInformeSovos = request({
  method: "GET",
  url: `${API_URL}/directus/informe-sovos`,
  returnData: (data: any) => data?.data ?? data,
});
