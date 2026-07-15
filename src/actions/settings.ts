"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

// ─── Storefront ───────────────────────────────────────────────────────────────

export const getStorefrontHome = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.storefrontHome}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getStorefrontHome]", error);
        return null;
    }
};

export const getStorefrontSettings = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getStoreFront}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getStorefrontSettings]", error);
        return null;
    }
};

// ─── Shipping Methods ─────────────────────────────────────────────────────────

interface GetShippingMethodsParams {
    totalOrderAmount?: number;
    totalOrderQuantity?: number;
}

export const getShippingMethods = async ({
    totalOrderAmount = 0,
    totalOrderQuantity = 0,
}: GetShippingMethodsParams = {}) => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getShippingMethod}`, {
            params: {
                total_order_amount: totalOrderAmount,
                total_order_quantity: totalOrderQuantity,
            },
        });
        return response?.data?.result;
    } catch (error) {
        console.error("[getShippingMethods]", error);
        return null;
    }
};

// ─── Payment Methods ──────────────────────────────────────────────────────────

export const getPaymentMethods = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getPaymentMethod}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getPaymentMethods]", error);
        return null;
    }
};
