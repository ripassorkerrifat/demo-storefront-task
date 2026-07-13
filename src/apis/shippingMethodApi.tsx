import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";

export const getShippingMethod = async (total_order_amount = 0, total_order_quantity = 0) => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getShippingMethod}`, {
            params: { total_order_amount, total_order_quantity }
        });
        return {
            data: response?.data?.result?.data,
        };
    } catch (error) {

        return null;
    }
};

