import { getPaymentMethodsServerAction } from "@/actions/settings";
import { useQuery } from "@tanstack/react-query";

export const usePaymentMethod = (options = {}) => {
    return useQuery({
        queryKey: ["payment-method"],
        queryFn: () => getPaymentMethodsServerAction(),
        ...options
    });
};