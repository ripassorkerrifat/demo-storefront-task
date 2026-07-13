import { API_ENDPOINTS } from "@/core/endpoints";
import { API } from "./api";


export const createIncompleteOrder = async (orderData: any) => {
    try {
        const formData = new FormData();

        formData.append('name', orderData?.name || '');
        formData.append('address', orderData?.address || '');
        formData.append('phone', orderData?.phone || '');
        formData.append('total_amount', orderData?.total_amount || '');

        if (orderData?.items && Array.isArray(orderData.items)) {
            orderData.items.forEach((item: any, index: number) => {
                if (item?.product_id) {
                    formData.append(`items[${index}][product_id]`, item.product_id);
                }
                if (item?.product_name) {
                    formData.append(`items[${index}][product_name]`, item.product_name);
                }
                if (item?.price !== undefined && item?.price !== null) {
                    formData.append(`items[${index}][price]`, item.price.toString());
                }
                if (item?.sku_id && item.sku_id !== 'null' && item.sku_id !== '') {
                    formData.append(`items[${index}][sku_id]`, item.sku_id);
                }
                if (item?.quantity) {
                    formData.append(`items[${index}][quantity]`, item.quantity.toString());
                }
            });
        }

        const response = await API.post(API_ENDPOINTS.createIncompleteOrder, formData);
        return response?.data;

    } catch (error) {
        return null;
    }
};