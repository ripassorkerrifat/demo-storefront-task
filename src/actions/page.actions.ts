"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";


export const getPageDetails = async (slug: string) => {
    try {
        const response = await API.get(
            API_ENDPOINTS.pageDetails.replace("{slug}", slug),
        );
        return response?.data?.result;
    } catch (error) {
        console.error("[getPageDetails]", error);
        return null;
    }
};
