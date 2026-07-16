import {getShippingMethods} from "@/actions/shipping.actions";
import {useQuery} from "@tanstack/react-query";

export const useGetShippingMethod = (
    total_order_amount = 0,
    total_order_quantity = 0,
    options = {},
) => {
    return useQuery({
        queryKey: ["shipping-method", total_order_amount, total_order_quantity],
        queryFn: () =>
            getShippingMethods({
                totalOrderAmount: total_order_amount,
                totalOrderQuantity: total_order_quantity,
            }),
        ...options,
    });
};
