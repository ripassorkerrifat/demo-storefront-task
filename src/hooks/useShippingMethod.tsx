import { getShippingMethod } from "@/apis/shippingMethodApi"
import { useQuery } from "@tanstack/react-query"

export const useGetShippingMethod = (total_order_amount = 0, total_order_quantity = 0, options = {}) => {
    return useQuery({
        queryKey: ["shipping-method", total_order_amount, total_order_quantity],
        queryFn: () => getShippingMethod(total_order_amount, total_order_quantity),
        enabled: total_order_amount > 0 && total_order_quantity > 0,
        ...options
    })
}