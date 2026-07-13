import { API_BASE } from "@/utils/constant";
import { API_VERSION } from "@/utils/constant";
import { API_ENDPOINTS } from "@/core/endpoints";
export interface CheckoutPayload {
  contact_name: string;
  contact_phone: string;
  shipping_address: string;
  shipping_method_id: string;
  shipping_charge: number;
  additional_note: string | null;
  order_items: Array<{
    product_id: string;
    sku_id: string | null;
    quantity: number;
  }>;
}

export interface CheckoutResponse {
  success: boolean;
  data?: any;
  errors?: Record<string, string[]>;
  message?: string;
  result?: {
    id: string;
    invoice_no: string;
    status: string;
    payment_status: string;
  };
}


export const checkoutAPI = {
  createOrder: async (payload: CheckoutPayload, domain?: string): Promise<CheckoutResponse> => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      };

      headers['x-domain'] = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;

      const response = await fetch(`${API_BASE}/${API_VERSION.V1}${API_ENDPOINTS.checkOut}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      const data = await response.json();

      if (!response.ok || data.errors) {
        return {
          success: false,
          errors: data.errors,
          message: data.message || 'Something went wrong',
        };
      }

      return {
        success: true,
        data: data,
        result: data?.result || data?.data?.result,
      };
    } catch (error: any) {
      console.error('Checkout API Error:', error);
      return {
        success: false,
        message: error.message || 'Network error occurred',
      };
    }
  },
};