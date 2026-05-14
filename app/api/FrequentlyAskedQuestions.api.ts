import request, { API_URL } from "./_request";

export const useGetFrequentlyAskedQuestions = request({
  method: "GET",
  url: `${API_URL}/directus/get-preguntas-frecuentes`,
  returnData: (data: any) => data?.data ?? data,
});
