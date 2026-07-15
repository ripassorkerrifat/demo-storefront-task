"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";

export const getFeaturedProducts = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.featuredProducts}`);
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const searchProductsAction = async (search: string) => {
    try {
        const response = await API.get(`${API_ENDPOINTS.productList}`, {
            params: { page: 1, per_page: 12, search, sort_by: "" }
        });
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const getProductDetailsAction = async (id: string) => {
    try {
        const response = await API.get(
            API_ENDPOINTS.productDetails.replace("{product_id}", id),
        );
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const getRelatedProductsAction = async (id: string) => {
    try {
        const response = await API.get(
            API_ENDPOINTS.relatedProducts.replace("{product_id}", id),
        );
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const getStoreFrontProductPageAction = async () => {
    try {
        const response = await API.get(
            `${API_ENDPOINTS.getStoreFrontProductPage}`,
        );
        return response?.data?.result;
    } catch (error) {
        console.log(error);
        return null;
    }
};

export const validateCartAction = async (slugs: string[]) => {
    try {
        const results = await Promise.all(
            slugs.map(async (slug) => {
                try {
                    const response = await API.get(
                        API_ENDPOINTS.productDetails.replace("{product_id}", slug),
                    );
                    return { slug, exists: Boolean(response?.data?.result) };
                } catch {
                    return { slug, exists: false };
                }
            })
        );
        return results;
    } catch (error) {
        console.log(error);
        return [];
    }
};

export const getProductsServerAction = async (
    page: number,
    perPage: number,
    search: string,
    sortBy: string
) => {
    try {
        const response = await API.get(`${API_ENDPOINTS.productList}`, {
            params: { page, per_page: perPage, search, sort_by: sortBy }
        });
        return {
            data: response?.data?.result?.data,
            meta: response?.data?.result?.meta
        };
    } catch (error) {
        console.log("Server Action Fetch Error:", error);
        return null;
    }
};


