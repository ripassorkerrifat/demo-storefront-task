"use client";

import React, {useMemo} from "react";
import {ProductCard} from "./ProductCard";
import {Product} from "@/types/product";
import {resolveProductInStock} from "@/lib/productStock";

interface ProductGridProps {
    title?: string;
    limit?: number | null;
    orderBy?: string;
    products?: Product[];
}

const getDisplayPrice = (product: Product): number => {
    if (product?.product_type === "variable" && product?.price_range) {
        return product?.price_range.min;
    }
    return product?.price;
};

const isProductInStock = (product: Product): boolean => {
    return resolveProductInStock(product);
};

export function ProductGrid({
    title,
    limit = null,
    orderBy = "",
    products,
}: ProductGridProps) {
    console.log("features products", products);

    const allProducts = useMemo(() => {
        if (!products) return [];

        const normalizedProducts = Array.isArray(products)
            ? products
            : (((products as any)?.data || []) as Product[]);

        if (orderBy === "oldest") {
            return [...normalizedProducts].sort((a, b) => {
                const dateA = a?.created_at
                    ? new Date(a.created_at).getTime()
                    : 0;
                const dateB = b?.created_at
                    ? new Date(b.created_at).getTime()
                    : 0;
                return dateA - dateB;
            });
        }

        return normalizedProducts;
    }, [products, orderBy]);

    const displayedProducts = useMemo(() => {
        if (!limit) return allProducts;
        return allProducts.slice(0, limit);
    }, [allProducts, limit]);

    const mappedProducts = useMemo(() => {
        return displayedProducts.map((product) => ({
            id: product?.id,
            name: product?.name,
            slug: product?.slug,
            price: getDisplayPrice(product),
            image_thumbnail: product?.image_thumbnail ?? product?.image ?? "",
            image: product?.image ?? product?.image_thumbnail ?? "",
            description:
                product?.short_description || product?.description || "",
            productType: product?.product_type,
            discount_price: product?.discount_price ?? null,
            priceRange: product?.price_range,
            discount_price_range: product?.discount_price_range ?? null,
            skus: product?.skus,
            inStock: isProductInStock(product),
            allowOutOfStockOrders: product?.allow_out_of_stock_orders,
        }));
    }, [displayedProducts]);

    const displayTitle = title || "ALL PRODUCTS";

    if (!products) {
        return (
            <section className="bg-[#F8F8F8] py-20 text-center">
                <p className="text-gray-500">No products found</p>
            </section>
        );
    }

    return (
        <section className="bg-[#F8F8F8]">
            <div className="container mx-auto px-4 md:pt-11 pt-6">
                <h2 className="text-[24px] font-bold text-center uppercase">
                    {displayTitle}
                </h2>
            </div>

            <div className="container mx-auto px-4 py-8">
                {mappedProducts.length > 0 ? (
                    <>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {mappedProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-20">
                        <p className="text-gray-500">No products found</p>
                    </div>
                )}
            </div>
        </section>
    );
}
