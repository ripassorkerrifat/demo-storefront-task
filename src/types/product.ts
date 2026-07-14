export type Product = {
    id: string;
    name: string;
    slug: string;
    image: string | null;
    image_thumbnail: string | null;
    product_type: "single" | "variable";
    short_description: string | null;
    description: string | null;
    sku: string;
    price: number;
    discount_price?: number | null;
    created_at?: string;
    price_range?: {
        min: number;
        max: number;
    };
    skus?: Array<{
        id: string;
        sku: string;
        price: number;
        allow_out_of_stock_orders?: boolean;
        total_stock_quantity?: number;
        parent_id?: string | null;
    }>;
    allow_out_of_stock_orders: boolean;
    discount_price_range?: {
        min: number;
        max: number;
    } | null;
};
