import { getStorefrontHome } from '@/apis/storefrontHomePageApi';
import { useQuery } from '@tanstack/react-query';


export const useStorefrontHome = (options = {}) => {
    return useQuery({
        queryKey: ["storefront-home"],
        queryFn: () => getStorefrontHome(),
        ...options
    });
};