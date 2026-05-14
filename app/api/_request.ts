/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from "zustand";
import { axiosClient } from "~/utils/axiosClient";

export interface InternalState {
  loading: boolean;
  success: boolean;
  error: boolean;
  isConsulted: boolean;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  data: any;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  errorData: any;
  execute: (parameters: ExecuteParams) => void;
  reset: () => void;
}

const initialState = {
  loading: false,
  success: false,
  error: false,
  data: null,
  errorData: null,
  isConsulted: false,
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
  headers?: { [key: string]: string };
  silent?: boolean;
}

// que logica puedo aplicar para extraer el objecto de error de la respuesta
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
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
  isConsulted: boolean;
  error: boolean;
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  errorData: any;
  reset: () => void;
  execute: (parameters: ExecuteParams) => void;
}

export const API_URL =
  import.meta.env.VITE_API_URL ?? "https://api-stage.nectia-sercor.click";

export const DIRECTUS_URL =
  import.meta.env.VITE_DIRECTUS_URL ?? "https://directus-stage.nectia-sercor.click";

const request = (
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  { method, url, headers = {}, responseType, returnData }: any,
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  options?: any,
) =>
  create<InternalState>((set, get) => ({
    ...initialState,

    execute: (parameters: ExecuteParams = {}) => {
      const { id, data, params, force } = parameters;
      set((currentState) => ({
        ...initialState,
        isConsulted: currentState.isConsulted,
        loading: true,
      }));

      if (!force && method === "GET" && Boolean(get().data)) {
        return;
      }

      if (typeof window !== "undefined" && !parameters.silent) {
        localStorage.setItem("lastActivity", Date.now().toString());
      }

      axiosClient({
        method,
        url: url + (id ?? ""),
        data,
        params,
        responseType,
        headers: {
          "Content-Type": "application/json",
          Authorization: localStorage.getItem("token")
            ? `Bearer ${localStorage.getItem("token")}`
            : null,
          ...headers,
          ...(parameters?.headers ?? {}),
        },
      })
        .then((res) => {
          set({
            ...initialState,
            isConsulted: true,
            success: true,
            data: returnData ? returnData(res.data) : res.data,
          });
          options?.onSuccess?.(res);
          parameters?.onSuccess?.(res);
        })
        .catch((err) => {
          const isUnauthorized = err.response?.status === 401;

          if (isUnauthorized) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/";
          }

          set({
            ...initialState,
            isConsulted: true,
            error: true,
            errorData: parseError(err),
          });
          options?.onError?.(err);
          parameters?.onError?.(err);
        })
        .finally(() => {
          options?.onFinal?.();
          parameters?.onFinal?.();
        });
    },

    reset: () => set(initialState),
  }));

export default request;
