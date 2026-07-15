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

// ─── Variation & SKU Types for Product Detail Page ───────────────────────────

export type VariationOption = {
    id: string;
    value: string;
    name?: string;
};

export type ProductSku = {
    id: string;
    sku: string;
    price: number;
    discount_price?: number | null;
    allow_out_of_stock_orders?: boolean;
    total_stock_quantity?: number;
    parent_id?: string | null;
    variation_options?: VariationOption[];
};

export type ProductImage = {
    id: string;
    url: string;
    thumbnail?: string;
};

export type ProductCategory = {
    id: string;
    name: string;
    slug: string;
    image?: string | null;
    image_thumbnail?: string | null;
    description?: string | null;
};

export type ProductBrand = {
    id: string;
    name: string;
    slug: string;
    logo?: string | null;
};

export type ProductVariation = {
    id: string;
    name: string;
    variation_options: VariationOption[];
};

/**
 * Full product detail type — extends base Product with all
 * PDP-specific fields returned by the productDetails endpoint.
 */
export type ProductDetail = Product & {
    images?: ProductImage[];
    category?: ProductCategory | null;
    brand?: ProductBrand | null;
    parent?: {
        id: string;
        allow_out_of_stock_orders?: boolean;
        total_stock_quantity?: number;
        skus?: ProductSku[];
    } | null;
    skus?: ProductSku[];
    sections?: Array<{
        id: string;
        title?: string;
        content?: string;
        type?: string;
    }>;
    total_stock_quantity?: number;
    total_sales?: number;
};
