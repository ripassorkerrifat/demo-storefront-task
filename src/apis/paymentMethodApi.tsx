import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";


export const getPaymentMethod = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getPaymentMethod}`);
        return response?.data?.result;
    } catch (error) {

        return null;
    }
};
