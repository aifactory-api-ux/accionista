import request, { API_URL } from "./_request";

export const useGetEssentialFactsByCompany = request({
  method: "GET",
  url: `${API_URL}/directus/get-hechos-esenciales`,
  returnData: (data: any) => data,
});

export const useSLEssentialFacts = request({
  method: "GET",
  url: `${API_URL}/directus/sl-hechos-esenciales`,
  returnData: (data: any) => data?.data ?? data,
});

export const useCreateEssentialFacts = request({
  method: "POST",
  url: `${API_URL}/directus/create-hechos-esenciales`,
});

export const useUpdateEssentialFacts = request({
  method: "PUT",
  url: `${API_URL}/directus/update-hechos-esenciales`,
});

export const useDeleteEssentialFacts = request({
  method: "DELETE",
  url: `${API_URL}/directus/delete-hechos-esenciales`,
});

export const useGetEssentialFactsById = request({
  method: "GET",
  url: `${API_URL}/directus/get-hechos-esenciales-by-id`,
  returnData: (data: any) => data?.data ?? data,
});
