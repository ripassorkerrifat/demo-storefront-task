import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosHeaders } from "axios";

import { API_BASE, API_VERSION } from "../utils/constant";


const DEFAULT_TIMEOUT = 1000 * 60 * 3;

const COMMON_HEADERS = {
  Accept: "application/json",
  "local-timezone": Intl.DateTimeFormat().resolvedOptions().timeZone,
};

const createAxiosInstance = (
  baseURL: string,
  extraHeaders?: AxiosRequestConfig["headers"]
): AxiosInstance => {
  const instance = axios.create({
    baseURL,
    timeout: DEFAULT_TIMEOUT,
    headers: {
      ...COMMON_HEADERS,
      ...extraHeaders,
    },
  });

  instance.interceptors.request.use((config) => {
    config.headers["x-domain"] = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;
    return config;
  });

  return instance;
};

export const API = axios.create({
  baseURL: `${API_BASE}/${API_VERSION.V1}`,
});

API.interceptors.request.use((config) => {
  config.headers["x-domain"] = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;
  return config;
});

export const FileAPI = createAxiosInstance(
  `${API_BASE}/${API_VERSION.V1}`,
  {
    "Content-Type": "multipart/form-data",
  }
);

export function getServerErrorMessage(e: AxiosError) {
  const status = e?.response?.status || 400;
  const responseData: any = e?.response?.data || {};

  let message = "Something went wrong";

  if (responseData?.message) {
    message = responseData.message;
  }
  else if (status === 422) message = "Data is not valid";
  else if (status === 401) message = "Unauthenticated";
  else if (status === 404) message = "Store not found";
  else if (status >= 500) message = "Server error";

  return { status, message };
}

export const BroadcastingAuthEndpoint = `${API_BASE}/${API_VERSION.V1}/broadcasting/auth`;