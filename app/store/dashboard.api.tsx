import request, { API_URL } from "~/api/_request";

export const useGetContactInformation = request({
  method: "GET",
  url: `${API_URL}/directus/get-parametro-by-categoria?cat=`,
  returnData: (data: any) => data?.data ?? data,
});
