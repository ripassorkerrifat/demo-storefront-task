import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";
import { API_BASE } from "@/utils/constant";
import { API_VERSION } from "@/utils/constant";


export const getStoreFrontSSR = async (xDomain: string) => {
    const url = `${API_BASE}/${API_VERSION.V1}${API_ENDPOINTS.getStoreFront}`;

    try {
        const res = await fetch(url, {
            headers: {
                'x-domain': `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`,
            }
        });

        if (!res.ok) {
            throw new Error('Failed to fetch storefront');
        }

        const data = await res.json();
        return data?.result;
    } catch (error) {
        console.error('Storefront fetch error:', error);
        return null;
    }
};


export const getStoreFront = async () => {
    try {
        const response = await API.get(`${API_ENDPOINTS.getStoreFront}`);
        return response?.data?.result;
    } catch (error: any) {
        return { success: false, message: error.message };
    }
};

