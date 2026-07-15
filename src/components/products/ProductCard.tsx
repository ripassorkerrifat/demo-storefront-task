"use client";

import React, {useEffect, FC, useState} from "react";
import Link from "next/link";
import {useCart} from "@/components/cart/CartContext";
import {Button} from "@/components/ui/button";
import {assets} from "@/assets/assets";
import Image, {StaticImageData} from "next/image";
import {usePathname, useRouter} from "next/navigation";
import {GoCheckCircle} from "react-icons/go";
import {IoBagOutline} from "react-icons/io5";
import {trackAddToCart} from "@/lib/facebookPixel";
import {trackAddToCartDataLayer} from "@/lib/googleTagManager";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {resolveProductInStock} from "@/lib/productStock";

interface ProductCardProps {
    product: {
        id: string;
        name: string;
        slug: string;
        price: number;
        discount_price?: number | null;
        oldPrice?: number;
        discount?: string;
        image_thumbnail: string;
        image: string;
        description?: string;
        category?: string;
        productType?: "single" | "variable";
        priceRange?: {min: number; max: number};
        skus?: Array<{
            id: string;
            sku: string;
            price: number;
            allow_out_of_stock_orders?: boolean;
            total_stock_quantity?: number;
            parent_id?: string | null;
        }>;
        allow_out_of_stock_orders?: boolean;
        total_stock_quantity?: number;
        discount_price_range?: {min: number; max: number} | null;
        parent?: {
            allow_out_of_stock_orders?: boolean;
            total_stock_quantity?: number;
            skus?: Array<{
                id: string;
                allow_out_of_stock_orders?: boolean;
                total_stock_quantity?: number;
            }>;
        } | null;
        inStock?: boolean;
    };
}

export const ProductCard: FC<ProductCardProps> = ({product}) => {
    const {addToCart, setIsDrawerOpen} = useCart();
    const [isAdded, setIsAdded] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const {data: storefront} = useStoreFrontContext();
    const currencySymbol =
        storefront?.settings?.currency_info?.currency_symbol || "৳";
    const currencyCode = storefront?.settings?.currency_info?.currency || "BDT";

    const resolvedProductType =
        product?.productType ?? (product as any)?.product_type;

    const effectivePrice =
        typeof product?.discount_price === "number" &&
        product.discount_price >= 0 &&
        product.discount_price < product.price
            ? product.discount_price
            : product.price;

    const resolvedPriceRange =
        product?.priceRange ?? (product as any)?.price_range;
    const resolvedDiscountPriceRange =
        product?.discount_price_range ?? (product as any)?.discount_price_range;
    const hasVariableDiscount =
        resolvedProductType === "variable" &&
        resolvedDiscountPriceRange != null &&
        resolvedPriceRange != null &&
        resolvedDiscountPriceRange.min > 0 &&
        resolvedDiscountPriceRange.max > 0 &&
        resolvedDiscountPriceRange.max < resolvedPriceRange.max;

    const formatRange = (range: {min: number; max: number}): string => {
        if (range.min === range.max)
            return `${currencySymbol}${range.min.toLocaleString()}`;
        return `${currencySymbol}${range.min.toLocaleString()} - ${currencySymbol}${range.max.toLocaleString()}`;
    };

    const getDisplayPrice = (): string => {
        if (resolvedProductType === "variable") {
            if (hasVariableDiscount && resolvedDiscountPriceRange) {
                return formatRange(resolvedDiscountPriceRange);
            }
            if (resolvedPriceRange) {
                return formatRange(resolvedPriceRange);
            }
        }
        if (product?.discount_price != null) {
            return `${currencySymbol}${product.discount_price.toLocaleString()}`;
        }
        return `${currencySymbol}${product?.price?.toLocaleString() || "0"}`;
    };

    const originalPrice: number | null =
        product?.discount_price != null
            ? product.price
            : (product?.oldPrice ?? null);

    const discountBadge = (): {min: number; max: number} | null => {
        if (hasVariableDiscount) {
            const validPcts: number[] = [];

            if (
                resolvedPriceRange.min > 0 &&
                resolvedPriceRange.min > resolvedDiscountPriceRange.min
            ) {
                const pct = Math.round(
                    ((resolvedPriceRange.min - resolvedDiscountPriceRange.min) /
                        resolvedPriceRange.min) *
                        100,
                );
                if (pct > 0) validPcts.push(pct);
            }
            if (
                resolvedPriceRange.max > 0 &&
                resolvedPriceRange.max > resolvedDiscountPriceRange.max
            ) {
                const pct = Math.round(
                    ((resolvedPriceRange.max - resolvedDiscountPriceRange.max) /
                        resolvedPriceRange.max) *
                        100,
                );
                if (pct > 0) validPcts.push(pct);
            }

            if (validPcts.length === 0) return null;
            const low = Math.min(...validPcts);
            const high = Math.max(...validPcts);
            return {min: low, max: high};
        }
        if (
            originalPrice != null &&
            product.discount_price != null &&
            product.discount_price < originalPrice &&
            originalPrice > 0
        ) {
            const pct = Math.round(
                ((originalPrice - product.discount_price) / originalPrice) *
                    100,
            );
            return pct > 0 ? {min: pct, max: pct} : null;
        }
        return null;
    };

    const discountPercent = discountBadge();

    const isInStock: boolean =
        product?.inStock ??
        resolveProductInStock({
            ...(product as any),
            product_type: resolvedProductType,
        });

    const getProductImage = (): string | StaticImageData => {
        if (product?.image) {
            return product?.image;
        }
        return assets.fallbackImage;
    };

    const handleAddToCart = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (resolvedProductType === "variable") {
            router.push(`/products/${product.slug}`);
            return;
        }

        if (!isInStock || isAdded) return;

        addToCart({
            id: product?.id,
            slug: product?.slug,
            name: product?.name,
            price: effectivePrice,
            image: product?.image_thumbnail,
            quantity: 1,
        });
        setIsAdded(true);

        trackAddToCart(
            {
                id: product?.id || "",
                name: product?.name || "",
                price: effectivePrice || 0,
                currency: currencyCode,
            },
            storefront?.facebook_pixel?.pixels?.[0]?.test_event_code,
        );

        if (storefront?.google_tag_manager?.enabled) {
            trackAddToCartDataLayer({
                id: product?.id || "",
                name: product?.name || "",
                price: effectivePrice || 0,
                item_category: product?.category || "",
                currency: currencyCode,
                quantity: 1,
            });
        }

        setTimeout(() => {
            setIsAdded(false);
        }, 1200);
    };

    useEffect(() => {
        setIsDrawerOpen(false);
    }, [pathname, setIsDrawerOpen]);

    useEffect(() => {
        const handleRouteChange = () => {
            setIsDrawerOpen(false);
        };

        window.addEventListener("popstate", handleRouteChange);

        return () => {
            window.removeEventListener("popstate", handleRouteChange);
        };
    }, [setIsDrawerOpen]);

    return (
        <div className="group relative bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full">
            <Link
                href={`/products/${product.slug}`}
                className="flex flex-col flex-grow">
                <div className="relative aspect-square bg-gray-50 overflow-hidden">
                    {getProductImage() ? (
                        <Image
                            src={getProductImage()}
                            alt={product.name}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 300px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = "none";
                                if (target.parentElement) {
                                    const fallback =
                                        document.createElement("div");
                                    fallback.className =
                                        "flex items-center justify-center h-full bg-gray-100";
                                    target.parentElement.appendChild(fallback);
                                }
                            }}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full bg-gray-100">
                            <span className="text-gray-400 text-sm">
                                No Image
                            </span>
                        </div>
                    )}

                    {discountPercent !== null && (
                        <div className="absolute top-3 left-3 bg-black text-white text-[14px] font-bold px-3 py-1.5 flex items-center justify-center rounded-[500px] shadow-md">
                            {discountPercent.min === discountPercent.max
                                ? `-${discountPercent.max}%`
                                : `${discountPercent.min}% - ${discountPercent.max}%`}
                        </div>
                    )}

                    {!isInStock && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                            <span className="bg-white text-black px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                                Out of Stock
                            </span>
                        </div>
                    )}
                </div>

                <div className="p-3 flex flex-col items-center text-center flex-grow">
                    <h3 className="font-[400] text-[14px] sm:text-base line-clamp-2 min-h-[34px] transition-colors">
                        {product?.name}
                    </h3>

                    <div className="mt-auto">
                        <div className="flex gap-2 justify-center items-baseline flex-wrap">
                            <span className="font-bold text-black text-[14px]">
                                {getDisplayPrice()}
                            </span>

                            {originalPrice != null &&
                                originalPrice >
                                    (product?.discount_price ??
                                        product?.price) && (
                                    <span className="text-gray-400 line-through text-[14px]">
                                        {currencySymbol}
                                        {originalPrice.toLocaleString()}
                                    </span>
                                )}

                            {hasVariableDiscount && (
                                <span className="text-gray-400 line-through text-[14px]">
                                    {formatRange(resolvedPriceRange)}
                                </span>
                            )}
                        </div>

                        {resolvedProductType === "variable" &&
                            product.skus?.length && (
                                <p className="text-xs text-gray-500 mt-1">
                                    {product.skus.length}{" "}
                                    {product.skus.length === 1
                                        ? "variant"
                                        : "variants"}{" "}
                                    available
                                </p>
                            )}
                    </div>
                </div>
            </Link>

            <div className="p-4 pt-0">
                <Button
                    type="button"
                    variant="default"
                    onClick={handleAddToCart}
                    disabled={resolvedProductType !== "variable" && !isInStock}
                    className={`relative overflow-hidden w-full h-[38px] lg:text-[12px] rounded-[9px] text-[14px] font-bold flex items-center justify-center transition-all duration-300
          `}>
                    {resolvedProductType === "variable" ? (
                        <>Select Options</>
                    ) : isAdded ? (
                        <span className="relative flex items-center justify-center">
                            <span className="absolute inset-0 flex items-center justify-center">
                                <span className="spark spark-1"></span>
                                <span className="spark spark-2"></span>
                                <span className="spark spark-3"></span>
                                <span className="spark spark-4"></span>
                            </span>

                            <span className="check-wrapper">
                                <GoCheckCircle className="check-icon" />
                            </span>
                        </span>
                    ) : (
                        <>
                            <IoBagOutline className="w-4 h-4 mr-2" />
                            Add to cart
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};
