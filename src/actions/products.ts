"use server";

import {API} from "@/apis/api";
import {API_ENDPOINTS} from "@/core/endpoints";
import {Product, ProductDetail} from "@/types/product";

// ─── Products ────────────────────────────────────────────────────────────────

export const getFeaturedProducts = async (): Promise<Product[] | null> => {
    try {
        const response = await API.get(`${API_ENDPOINTS.featuredProducts}`);
        return response?.data?.result;
    } catch (error) {
        console.error("[getFeaturedProducts]", error);
        return null;
    }
};

export const searchProducts = async (search: string): Promise<Product[] | null> => {
    try {
        const response = await API.get(`${API_ENDPOINTS.productList}`, {
            params: {page: 1, per_page: 12, search, sort_by: ""},
        });
        return response?.data?.result;
    } catch (error) {
        console.error("[searchProducts]", error);
        return null;
    }
};

interface GetProductsParams {
    page?: number;
    perPage?: number;
    search?: string;
    sortBy?: string;
}

export const getProducts = async ({
    page = 1,
    perPage = 12,
    search = "",
    sortBy = "",
}: GetProductsParams = {}): Promise<{ data: Product[]; meta?: any } | null> => {
    try {
        const response = await API.get(`${API_ENDPOINTS.productList}`, {
            params: {page, per_page: perPage, search, sort_by: sortBy},
        });
        return response?.data?.result;
    } catch (error) {
        console.error("[getProducts]", error);
        return null;
    }
};

export const getProductDetails = async (id: string): Promise<ProductDetail | null> => {
    try {
        const response = await API.get(
            API_ENDPOINTS.productDetails.replace("{product_id}", id),
        );
        return response?.data?.result;
    } catch (error) {
        console.error("[getProductDetails]", error);
        return null;
    }
};

export const getRelatedProducts = async (id: string): Promise<ProductDetail[] | null> => {
    try {
        const response = await API.get(
            API_ENDPOINTS.relatedProducts.replace("{product_id}", id),
        );
        return response?.data?.result;
    } catch (error) {
        console.error("[getRelatedProducts]", error);
        return null;
    }
};

export const getStorefrontProductPage = async () => {
    try {
        const response = await API.get(
            `${API_ENDPOINTS.getStoreFrontProductPage}`,
        );
        return response?.data?.result;
    } catch (error) {
        console.error("[getStorefrontProductPage]", error);
        return null;
    }
};

// ─── Cart Validation ──────────────────────────────────────────────────────────

export const validateCart = async (slugs: string[]) => {
    try {
        // NOTE: No batch endpoint available — parallel individual calls used.
        // Consider adding POST /products/validate-batch endpoint in future.
        const results = await Promise.all(
            slugs.map(async (slug) => {
                try {
                    const response = await API.get(
                        API_ENDPOINTS.productDetails.replace(
                            "{product_id}",
                            slug,
                        ),
                    );
                    return {slug, exists: Boolean(response?.data?.result)};
                } catch {
                    return {slug, exists: false};
                }
            }),
        );
        return results;
    } catch (error) {
        console.error("[validateCart]", error);
        return [];
    }
};
