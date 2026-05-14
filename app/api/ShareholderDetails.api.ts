import request, { API_URL } from "./_request";

export const useGetShareholderDetails = request({
  method: "GET",
  url: `${API_URL}/functions/get-user-data-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetUserDataDetails = request({
  method: "GET",
  url: `${API_URL}/directus/get-user-data`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetShareHolderRequestChanges = request({
  method: "GET",
  url: `${API_URL}/directus/get-self-request-changes`,
  returnData: (data: any) => data?.data ?? data,
});

export const useShareHolderRequestChange = request({
  method: "POST",
  url: `${API_URL}/directus/request-change-data`,
  returnData: (data: any) => data?.data ?? data,
});
