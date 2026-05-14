import downloadFile from "./_downloadFile";
import request, { API_URL } from "./_request";

export const useGetSLMovementStatement = request({
  url: `${API_URL}/functions/sl-cartola`,
  method: "GET",
  returnData: (data: any) => data?.data ?? data,
});

export const useGetMovementStatementDetail = request({
  url: `${API_URL}/functions/consulta-cartola-detalles`,
  method: "POST",
  returnData: (data: any) => data?.data ?? data,
});

export const useGetMovementSummary = request({
  url: `${API_URL}/functions/consulta-cartola-resumen`,
  method: "POST",
  returnData: (data: any) => data?.data ?? data,
});

export const useDownloadMovementStatement = downloadFile({
  method: "GET",
  url: `${API_URL}/pdf-generator/cartola-accionaria-detallada`,
  headers: {
    Accept: "application/pdf",
  },
});
