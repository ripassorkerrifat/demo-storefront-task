import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";
import { API_BASE } from "@/utils/constant";
import { API_VERSION } from "@/utils/constant";

export const pageDetails = async (slug: string) => {
    try {
        const response = await API.get(API_ENDPOINTS.pageDetails.replace('{slug}', slug));
        return response?.data?.result;
    } catch (error) {

        return null;
    }
}

export const getPageDetailsSSR = async (xDomain: string, slug: string) => {
    try {
        const res = await fetch(
            `${API_BASE}/${API_VERSION.V1}${API_ENDPOINTS.pageDetails.replace('{slug}', slug)}`,
            {
                headers: {
                    'x-domain': `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`,
                },
                next: { revalidate: 60 },
            }
        );

        if (!res.ok) {
            throw new Error('Failed to fetch page details');
        }

        const data = await res.json();
        return data?.result;
    } catch (error) {
        console.error('Page details fetch error:', error);
        return null;
    }
}

