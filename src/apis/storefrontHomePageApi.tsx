import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";


export const getStorefrontHome = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.storefrontHome}`);
        return response?.data?.result;
    } catch (error) {

        return null;
    }
};

