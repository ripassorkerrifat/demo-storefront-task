import {getPaymentMethods} from "@/actions/settings";
import {useQuery} from "@tanstack/react-query";

export const usePaymentMethod = (options = {}) => {
    return useQuery({
        queryKey: ["payment-method"],
        queryFn: () => getPaymentMethods(),
        ...options,
    });
};