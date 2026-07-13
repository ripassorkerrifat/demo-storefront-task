import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";


export const getStoreFrontProductPage = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getStoreFrontProductPage}`);
        return response?.data?.result;
    } catch (error) {

        return null;
    }
};

