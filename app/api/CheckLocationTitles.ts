import request, { API_URL } from "./_request";

export const useGetSLCheckLocationTitles = request({
  method: "GET",
  url: `${API_URL}/functions/sl-consulta-ubicacion-titulo`,
  returnData: (data: any) => data?.data ?? data,
});

export const useGetCheckLocationTitle = request({
  method: "POST",
  url: `${API_URL}/functions/consulta-ubicacion-titulo`,
  returnData: (data: any) => data?.data ?? data,
});
