import axios, {AxiosError} from "axios";

import {API_BASE, API_VERSION} from "../utils/constant";

export const API = axios.create({
    baseURL: `${API_BASE}/${API_VERSION.V1}`,
});

API.interceptors.request.use((config) => {
    config.headers["x-domain"] =
        `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;
    return config;
});

export function getServerErrorMessage(e: AxiosError) {
    const status = e?.response?.status || 400;
    const responseData: any = e?.response?.data || {};

    let message = "Something went wrong";

    if (responseData?.message) {
        message = responseData.message;
    } else if (status === 422) message = "Data is not valid";
    else if (status === 401) message = "Unauthenticated";
    else if (status === 404) message = "Store not found";
    else if (status >= 500) message = "Server error";

    return {status, message};
}

export const BroadcastingAuthEndpoint = `${API_BASE}/${API_VERSION.V1}/broadcasting/auth`;
