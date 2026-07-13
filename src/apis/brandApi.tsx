import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";

type GetBrandsParams = {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
};


export const getBrands = async ({ slug, page, search, per_page, sort_by }: GetBrandsParams) => {
    try {
        const url = API_ENDPOINTS.getBrands.replace('{slug}', slug);

        const response = await API.get(url, {
            params: { page, search, per_page, sort_by },
        });

        return response?.data?.result;
    } catch (error) {
        return null;
    }
};