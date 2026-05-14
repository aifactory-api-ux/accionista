import request, { API_URL } from "./_request";

export const useGetSLTaxCertificate57Bis = request({
  method: "GET",
  url: `${API_URL}/functions/sl-certificado-57`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostTaxCertificate57Bis = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-certificado-57`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetTaxCertificate57Bis = request({
  method: "GET",
  responseType: "blob",
  url: `${API_URL}/pdf-generator/certificado-57bis`,
  returnData: (data: any) => data?.data ?? data,
});
