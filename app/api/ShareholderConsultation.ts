import request, { API_URL } from "./_request";

export const useGetShareholderConsultation = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetShareholderSituationLegal = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-legal-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useSLShareholderGetTitleLocation = request({
  method: "GET",
  url: `${API_URL}/functions/sl-ubicacion-titulo-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useShareholderGetTitleLocation = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-ubicacion-titulo-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useShareholderRegistry = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-registro-firma-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useSLShareholderConsultation = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-saldos-accionista`,
  returnData: (data: any) => data?.data ?? data,
});

export const useShareholderConsultation = request({
  method: "GET",
  url: `${API_URL}/functions/consulta-saldos-accionista`,
  returnData: (data: any) => data?.data ?? data,
});
