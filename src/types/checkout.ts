export interface ShippingMethod {
    id: string;
    name: string;
    description: string | null;
    type: string;
    charge: number;
    is_active: boolean;
    require_type?: string;
    require_value?: number;
}

export interface PaymentMethod {
    id: string;
    name: string;
    description: string | null;
    is_active: boolean;
}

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
