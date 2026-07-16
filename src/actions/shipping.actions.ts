"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

export interface GetShippingMethodsParams {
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
