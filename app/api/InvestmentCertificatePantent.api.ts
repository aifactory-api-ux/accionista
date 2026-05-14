import request, { API_URL } from "./_request";

export const useGetSLInvestmentCertificatePatent = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-inversion-patente`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetInvestmentCertificatePatent = request({
  method: "GET",
  url: `${API_URL}/pdf-generator/certificado-inversion-patente`,
  returnData: (data: any) => data?.data ?? data,

  responseType: "blob",
});

export const useGetInvestmentCertificatePatentInfo = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-inversion-patente`,
  returnData: (data: any) => data?.data ?? data,
});
