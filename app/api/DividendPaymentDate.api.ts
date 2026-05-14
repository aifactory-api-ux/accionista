import request, { API_URL } from "./_request";

export const useGetDividendPaymentDate = request({
  method: "GET",
  url: `${API_URL}/directus/get-fecha-de-pagos`,
  returnData: (data: any) => data?.data ?? data,
});

export const useCreateDividendPaymentDate = request({
  method: "POST",
  url: `${API_URL}/directus/create-fecha-pago-dividendos`,
});

export const useUpdateDividendPaymentDate = request({
  method: "PUT",
  url: `${API_URL}/directus/update-fecha-pago-dividendos`,
});

export const useDeleteDividendPaymentDate = request({
  method: "DELETE",
  url: `${API_URL}/directus/delete-fecha-pago-dividendos`,
});

export const useGetSLDividendPaymentDate = request({
  method: "GET",
  url: `${API_URL}/directus/sl-fecha-pago-dividendos`,
  returnData: (data: any) => data?.data ?? data,
}); 

export const useGetDividendPaymentDateById = request({
  method: "GET",
  url: `${API_URL}/directus/get-fecha-de-pagos-by-id`,
  returnData: (data: any) => data?.data ?? data,
});
