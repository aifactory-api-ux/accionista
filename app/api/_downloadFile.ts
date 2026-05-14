/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from "zustand";
import { axiosClient } from "~/utils/axiosClient";

export interface InternalState {
  loading: boolean;
  success: boolean;
  error: boolean;
  data: any;
  errorData: any;
  execute: (parameters: ExecuteParams) => void;
}

const initialState = {
  loading: false,
  success: false,
  error: false,
  data: null,
  errorData: null,
};

export interface ExecuteParams {
  id?: string;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  data?: { [key: string]: any };
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  params?: any;
  force?: boolean;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  onSuccess?: (res: any) => any;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  onError?: (err: any) => any;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  onFinal?: () => any;
  fileName?: string;
}

// que logica puedo aplicar para extraer el objecto de error de la respuesta

const parseError = (error: any) => {
  try {
    const errorExtract = error.message.split("Error: ")[1];
    const errorParse = errorExtract ? JSON.parse(errorExtract) : error;
    return errorParse;
  } catch (err) {
    return error;
  }
};

export interface GenericRequestObject {
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  data: any;
  loading: boolean;
  success: boolean;
  error: boolean;
  errorData: any;
  execute: (parameters: ExecuteParams) => void;
}

export const API_URL = "https://api-stage.nectia-sercor.click";

const downloadFile = ({ method, url, headers = {} }: any, options?: any) =>
  create<InternalState>((set) => ({
    ...initialState,

    execute: (parameters: ExecuteParams = {}) => {
      const { id, data, params, fileName = "file.pdf" } = parameters;
      set({ ...initialState, loading: true });
      if (typeof window !== "undefined") {
        localStorage.setItem("lastActivity", Date.now().toString());
      }
      axiosClient({
        method,
        url: url + (id ?? ""),
        data,
        params,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          ...headers,
        },
        responseType: "blob",
      })
        .then((res) => {
          const url = window.URL.createObjectURL(new Blob([res.data]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", fileName);
          document.body.appendChild(link);

          // Para dispositivos móviles y navegadores que no soportan createObjectURL
          if ((navigator as any)?.msSaveOrOpenBlob) {
            (navigator as any).msSaveOrOpenBlob(new Blob([res.data]), fileName);
          } else {
            link.click();
          }

          link.remove();
          window.URL.revokeObjectURL(url);

          set({
            ...initialState,
            success: true,
            loading: false,
            data: res.data,
          });
        })
        .catch((err) => {
          set({
            ...initialState,
            loading: false,
            error: true,
            errorData: parseError(err),
          });
          options?.onError?.(err);
          parameters?.onError?.(err);
        })
        .finally(() => {
          options?.onFinal?.();
          parameters?.onFinal?.();
          set({
            ...initialState,
            loading: false,
            error: false,
          });
        });
    },
  }));

export default downloadFile;
