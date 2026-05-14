import request, { API_URL } from "./_request";

export const useGetLinkInterest = request({
  method: "GET",
  url: `${API_URL}/directus/get-link-interes`,
  returnData: (data: any) => data?.data ?? data,
});
