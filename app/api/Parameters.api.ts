import request, { API_URL } from "./_request";

export const useGetParameters = request({
  url: `${API_URL}/directus/get-parameters`,
  method: "GET",
  returnData: (data: any) => data?.data ?? data,
});

export const useGetParameterByCode = request({
  url: `${API_URL}/directus/get-parameter-by-code`,
  method: "GET",
  returnData: (data: any) => data?.data ?? data,
});

export const useUpdateParameters = request({
  url: `${API_URL}/directus/update-parameters`,
  method: "PUT",
  returnData: (data: any) => data?.data ?? data,
});
