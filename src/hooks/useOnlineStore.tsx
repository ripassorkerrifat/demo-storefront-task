import { getOnlineStore } from "@/apis/onlineStoreApi";
import { useQuery } from "@tanstack/react-query";


export const useOnlineStore = (options = {}) => {
    return useQuery({
        queryKey: ["online-store"],
        queryFn: () => getOnlineStore(),
        ...options
    })
}