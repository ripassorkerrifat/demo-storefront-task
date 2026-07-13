import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";

export const getOnlineStore = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getOnlineSore}`);
        return response?.data?.result;
    } catch (error) {

        return null;
    }
};

