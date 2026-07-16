"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

export const getStorefrontSettings = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getStoreFront}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getStorefrontSettings]", error);
        return null;
    }
};

export const getStorefrontHome = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.storefrontHome}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getStorefrontHome]", error);
        return null;
    }
};
