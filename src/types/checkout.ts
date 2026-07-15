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
