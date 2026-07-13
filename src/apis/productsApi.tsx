import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";
import { API_BASE } from "@/utils/constant";
import { API_VERSION } from "@/utils/constant";


export const getProducts = async (page = 1, perPage = 10, search = '', sort_by = '') => {
    try {
        const response = await API.get(`${API_ENDPOINTS.productList}`, {
            params: { page, per_page: perPage, search, sort_by }
        });
        return {
            data: response?.data?.result?.data,
            meta: response?.data?.result?.meta
        };
    } catch (error) {

        return null;
    }
};

export const getFeaturedProducts = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.featuredProducts}`);
        return response?.data?.result;
    } catch (error) {

        return null;
    }
};


export const getProductDetails = async (id: string) => {
    try {
        const response = await API.get(API_ENDPOINTS.productDetails.replace('{product_id}', id));
        return response?.data?.result;
    } catch (error) {

        return null;
    }
}

export const getProductDetailsTitle = async (xDomain: string, id: string) => {
    const url = `${API_BASE}/${API_VERSION.V1}${API_ENDPOINTS.productDetails.replace('{product_id}', id)}`;
    try {
        const res = await fetch(
            url,
            {
                headers: {
                    'x-domain': `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`,
                },
                next: { revalidate: 60 },
            }
        );

        if (!res.ok) {
            throw new Error('Failed to fetch product details');
        }

        const data = await res.json();
        return data?.result;
    } catch (error) {
        console.error('Product fetch error:', error);
        return null;
    }
};


export const getRelatedProducts = async (id: string) => {
    try {
        const response = await API.get(API_ENDPOINTS.relatedProducts.replace('{product_id}', id));
        return response?.data?.result;
    } catch (error) {

        return null;
    }
}

//  `https://admin.stepupdesign.site/v1/storefront/products/${id}`,
