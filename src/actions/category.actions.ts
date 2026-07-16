"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

export interface GetCategoriesParams {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
}

export const getCategories = async ({
    slug,
    page,
    search,
    per_page,
    sort_by,
}: GetCategoriesParams) => {
    try {
        const url = API_ENDPOINTS.getCategories.replace("{slug}", slug);
        const response = await API.get(url, {
            params: {page, search, per_page, sort_by},
        });
        return response?.data?.result;
    } catch (error) {
        console.error("[getCategories]", error);
        return null;
    }
};
