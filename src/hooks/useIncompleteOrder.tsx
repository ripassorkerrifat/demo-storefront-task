import { useMutation } from "@tanstack/react-query";
import { createIncompleteOrder } from "@/apis/incompleteOrderApi";


export const useCreateIncompleteOrder = () => {
    return useMutation({
        mutationFn: async (payload: any) => await createIncompleteOrder(payload),
    });

}