import { getStoreFront } from '@/apis/storefrontApi';
import { useQuery } from '@tanstack/react-query';


export const useStoreFront = (options = {}) => {
    return useQuery({
        queryKey: ["storefront"],
        queryFn: async () => {  
            const data = await getStoreFront();
            sessionStorage.setItem('storefront', JSON.stringify(data));
            return data;
        },
        staleTime: 1, 
        retry: 1,
        ...options
    });
};