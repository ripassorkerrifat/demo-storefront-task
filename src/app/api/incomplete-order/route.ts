import { NextRequest, NextResponse } from "next/server";
import { API } from "@/apis/api";
import { API_ENDPOINTS } from "@/core/endpoints";

export async function POST(req: NextRequest) {
    try {
        const orderData = await req.json();
        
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
        return NextResponse.json(response?.data);
    } catch (error: any) {
        console.error('Incomplete Order Route Error:', error);
        return NextResponse.json(
            { success: false, message: error.message || "An error occurred" },
            { status: 500 }
        );
    }
}
