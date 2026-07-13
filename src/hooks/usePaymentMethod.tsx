import { getPaymentMethod } from "@/apis/paymentMethodApi";
import { useQuery } from "@tanstack/react-query";

export const usePaymentMethod = (options = {}) => {
    return useQuery({
        queryKey: ["payment-method"],
        queryFn: () => getPaymentMethod(),
        ...options
    });
};