import request, { API_URL } from "./_request";

export const useGetConsultationBalance = request({
  method: "GET",
  url: `${API_URL}/pdf-generator/certificado-saldos`,
  responseType: "blob",
});

export const useGetSLConsultationBalance = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-saldos`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostConsultationBalance = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-saldos`,
  returnData: (data: any) => data?.data ?? data,
});
