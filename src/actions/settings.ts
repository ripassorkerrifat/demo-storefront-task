"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

export const getStorefrontHome = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.storefrontHome}`);
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};
