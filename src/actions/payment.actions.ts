"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";


export const getPaymentMethods = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getPaymentMethod}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getPaymentMethods]", error);
        return null;
    }
};
