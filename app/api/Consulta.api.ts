import downloadFile from "./_downloadFile";
import request, { API_URL } from "./_request";

export const useGetSelectData = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-dividendos`,
  returnData: (data: any) => data?.data ?? data,
});

export const usePostConsultaDividendos = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-dividendos`,
  returnData: (data: any) => data?.data ?? data,
});

export const useDownloadCertificateDividends = downloadFile({
  method: "GET",
  url: `${API_URL}/pdf-generator/certificado-dividendos`,
  returnData: (data: any) => data?.data ?? data,
  headers: {
    Accept: "application/pdf",
  },
});

export const useCertificateDividends = request({
  method: "GET",
  url: `${API_URL}/pdf-generator/certificado-dividendos`,
  returnData: (data: any) => data?.data ?? data,
  responseType: "blob",
});

export const useGetSelectDataLegalSituations = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-situacion-legal`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetLegalSituations = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-situacion-legal`,
  returnData: (data: any) => data?.data ?? data,
});
