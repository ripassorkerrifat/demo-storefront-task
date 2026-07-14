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
