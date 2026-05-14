import request, { API_URL } from "./_request";

export const useGetSLTaxCertificate = request({
  method: "GET",
  url: `${API_URL}/functions/sl-certificados-tributarios`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostTaxCertificate = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-certificados-tributarios`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetTaxCertificate = request({
  method: "GET",
  responseType: "blob",
  url: `${API_URL}/pdf-generator/certificado-tributario`,
  returnData: (data: any) => data?.data ?? data,
});
