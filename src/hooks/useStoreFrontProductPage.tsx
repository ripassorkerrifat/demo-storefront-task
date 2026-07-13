
import { getStoreFrontProductPage } from '@/apis/storefrontProductPageApi';
import { useQuery } from '@tanstack/react-query';


export const useStoreFrontProductPage = (options = {}) => {
    return useQuery({
        queryKey: ["storefront-product-page"],
        queryFn: () => getStoreFrontProductPage(),
        ...options
    });
};