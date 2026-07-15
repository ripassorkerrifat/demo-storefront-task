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

export const getStorefrontSettings = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getStoreFront}`);
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const getShippingMethodsServerAction = async (
    totalOrderAmount = 0,
    totalOrderQuantity = 0
) => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getShippingMethod}`, {
            params: { total_order_amount: totalOrderAmount, total_order_quantity: totalOrderQuantity }
        });
        return {
            data: response?.data?.result?.data,
        };
    } catch (error) {
        console.log("Server Action Shipping Fetch Error:", error);
        return null;
    }
};

export const getPaymentMethodsServerAction = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getPaymentMethod}`);
        return {
            data: response?.data?.result || []
        };
    } catch (error) {
        console.log("Server Action Payment Fetch Error:", error);
        return null;
    }
};
