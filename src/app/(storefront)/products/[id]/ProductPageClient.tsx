"use client";

import React, {useState, useEffect, useMemo, useCallback} from "react";
import Link from "next/link";
import {useParams, usePathname, useRouter} from "next/navigation";
import {ChevronRight} from "lucide-react";
import {useCart} from "@/components/cart/CartContext";

import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {trackAddToCart, trackViewContent} from "@/lib/facebookPixel";
import {ProductDetail} from "@/types/product";
import {resolveProductInStock} from "@/lib/productStock";
import {
    trackAddToCartDataLayer,
    trackViewContentDataLayer,
} from "@/lib/googleTagManager";

// Sub-components
import {ProductGallery} from "@/components/products/detail/ProductGallery";
import {ProductInfo} from "@/components/products/detail/ProductInfo";
import {VariationSelector} from "@/components/products/detail/VariationSelector";
import {ProductActions} from "@/components/products/detail/ProductActions";
import {ProductSecondaryActions} from "@/components/products/detail/ProductSecondaryActions";
import {ProductDescription} from "@/components/products/detail/ProductDescription";
import {RelatedProductsSection} from "@/components/products/detail/RelatedProductsSection";

const normalizeVariationName = (variationName: string): string => {
    if (!variationName) return "";
    return (
        variationName[0]?.toUpperCase() + variationName.slice(1).toLowerCase()
    );
};

// config options for custom layout / button styles from cms settings
interface StorefrontProductConfig {
    settings?: {
        cart_button?: {
            label?: string;
            enabled?: boolean;
            colors?: {background?: string; text?: string};
        };
        buy_now_button?: {
            label?: string;
            enabled?: boolean;
            colors?: {background?: string; text?: string};
        };
        whatsapp_button?: {label?: string; number?: string; enabled?: boolean};
        call_button?: {
            label?: string;
            number?: string;
            enabled?: boolean;
            colors?: {background?: string; text?: string};
        };
    };
    sections?: Array<{
        id?: string;
        type?: string;
        enabled?: boolean;
        settings?: {title?: string; [key: string]: unknown};
        [key: string]: unknown;
    }>;
}

interface ProductPageClientProps {
    product?: ProductDetail;
    storefrontProduct?: StorefrontProductConfig;
    relatedProductsPromise?: Promise<any>;
}

export default function ProductPageClient({
    product,
    storefrontProduct,
    relatedProductsPromise,
}: ProductPageClientProps) {
    const {id} = useParams();
    const productId = id as string;

    const {data: storefront} = useStoreFrontContext();

    const currencySymbol =
        storefront?.settings?.currency_info?.currency_symbol || "৳";
    const currencyCode = storefront?.settings?.currency_info?.currency || "BDT";
    const Breadcrumb = storefront?.settings?.features?.breadcrumb ?? true;

    const settings = storefrontProduct?.settings || {};
    const sections = storefrontProduct?.sections || [];

    const relatedProductsSection = sections.find(
        (section: any) =>
            section.type === "related_products" && section.enabled === true,
    );

    const cartButtonLabel = settings?.cart_button?.label || "Add to Cart";
    const cartButtonBgColor = settings?.cart_button?.colors?.background;
    const cartButtonTextColor = settings?.cart_button?.colors?.text;

    const buyNowButtonLabel = settings?.buy_now_button?.label || "Buy it now";
    const buyNowButtonBgColor = settings?.buy_now_button?.colors?.background;
    const buyNowButtonTextColor = settings?.buy_now_button?.colors?.text;

    const whatsappButtonLabel =
        settings?.whatsapp_button?.label || "WhatsApp Order";
    const whatsappButtonNumber =
        settings?.whatsapp_button?.number || "+8801901244566";
    const isWhatsappEnabled = settings?.whatsapp_button?.enabled !== false;

    const callButtonLabel = settings?.call_button?.label || "Call Now";
    const callButtonNumber = settings?.call_button?.number || "01901244566";
    const callButtonBgColor = settings?.call_button?.colors?.background;
    const callButtonTextColor = settings?.call_button?.colors?.text;
    const isCallEnabled = settings?.call_button?.enabled !== false;

    const relatedProductsTitle =
        relatedProductsSection?.settings?.title || "Related Products";

    const productDetails = useMemo(() => {
        if (!product) return null;

        const item = product as any;
        const variations: Record<string, {id: string; options: string[]}> = {};

        if (item.product_type === "variable" && item.skus) {
            item.skus.forEach((sku: any) => {
                sku.variation_options.forEach((opt: any) => {
                    const variationName = normalizeVariationName(
                        opt?.variation?.name || "",
                    );
                    if (!variations[variationName]) {
                        variations[variationName] = {
                            id: opt.variation.id,
                            options: [],
                        };
                    }
                    if (
                        !variations[variationName].options.includes(opt.value)
                    ) {
                        variations[variationName].options.push(opt.value);
                    }
                });
            });
        }

        const skuMap = new Map<string, any>();
        if (item.product_type === "variable" && item.skus) {
            item.skus.forEach((sku: any) => {
                const key = sku.variation_options
                    .sort((a: any, b: any) =>
                        a.variation.name.localeCompare(b.variation.name),
                    )
                    .map((opt: any) => opt.value)
                    .join("|");
                skuMap.set(key, sku);
            });
        }

        return {
            id: item?.id || "",
            productName: item?.name || "",
            image: item?.image,
            description: item?.description || "",
            shortDescription: item?.short_description || "",
            productType: item?.product_type,
            unit: item?.unit?.short_name || "N/A",
            category: item?.category?.name || "N/A",
            categorySlug: item?.category?.slug || "",
            brand: item?.brand?.name || "N/A",
            brandSlug: item?.brand?.slug || "",
            priceRange: item?.price_range,
            price: item?.price,
            discount_price: item?.discount_price ?? null,
            allowOutOfStockOrders: item?.allow_out_of_stock_orders,
            variations,
            skuMap,
            skus: item?.skus || [],
            parent: item?.parent || null,
            images: item?.images ?? [],
        };
    }, [product]);
    const router = useRouter();
    const {addToCart, setIsDrawerOpen} = useCart();
    const [quantity, setQuantity] = useState(1);
    const [selectedVariations, setSelectedVariations] = useState<
        Record<string, string>
    >({});
    const [activeImage, setActiveImage] = useState(0);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const pathname = usePathname();

    const productImages = useMemo(() => {
        if (productDetails?.images && productDetails.images.length > 0) {
            return productDetails.images.map((img: any) => img.url);
        }
        if (productDetails?.image) {
            return [productDetails.image];
        }
        return [];
    }, [productDetails]);

    useEffect(() => {
        setActiveImage(0);
    }, [productId, productImages.length]);

    const currentSku = useMemo(() => {
        if (!productDetails || productDetails.productType !== "variable")
            return null;

        const selectedValues = Object.keys(productDetails.variations)
            .sort()
            .map((variationName) => selectedVariations[variationName])
            .filter(Boolean);

        if (
            selectedValues.length !==
            Object.keys(productDetails.variations).length
        )
            return null;

        const key = selectedValues.join("|");
        return productDetails.skuMap.get(key) || null;
    }, [productDetails, selectedVariations]);

    const parentSkuMap = useMemo(() => {
        const parentSkus = productDetails?.parent?.skus || [];
        return new Map(parentSkus.map((sku: any) => [sku.id, sku]));
    }, [productDetails]);

    const isSkuInStock = useCallback(
        (sku: any) => {
            if (!sku) return false;

            if (parentSkuMap.size > 0) {
                if (!sku.parent_id) return false;
                const matchedParentSku = parentSkuMap.get(sku.parent_id);
                if (!matchedParentSku) return false;

                return resolveProductInStock({
                    product_type: "variable",
                    parent: {skus: [matchedParentSku]},
                    skus: [sku],
                });
            }

            return resolveProductInStock({
                product_type: "variable",
                skus: [sku],
            });
        },
        [parentSkuMap],
    );

    const currentPricing = useMemo(() => {
        if (productDetails?.productType === "variable") {
            if (currentSku) {
                const skuDiscount = currentSku.discount_price;
                const hasValidDiscount =
                    typeof skuDiscount === "number" &&
                    skuDiscount >= 0 &&
                    skuDiscount < currentSku.price;

                return {
                    displayPrice: hasValidDiscount
                        ? skuDiscount
                        : currentSku.price,
                    originalPrice: hasValidDiscount ? currentSku.price : null,
                };
            }

            if (productDetails.priceRange) {
                return {
                    displayPrice: productDetails.priceRange.min,
                    originalPrice: null,
                };
            }

            return {
                displayPrice: 0,
                originalPrice: null,
            };
        }

        const basePrice = productDetails?.price ?? 0;
        const discountPrice = productDetails?.discount_price;
        const hasValidDiscount =
            typeof discountPrice === "number" &&
            discountPrice >= 0 &&
            discountPrice < basePrice;

        return {
            displayPrice: hasValidDiscount ? discountPrice : basePrice,
            originalPrice: hasValidDiscount ? basePrice : null,
        };
    }, [productDetails, currentSku]);

    const isProductInStock = useMemo(() => {
        return resolveProductInStock(product as any);
    }, [product]);

    const isCurrentSelectionInStock = useMemo(() => {
        if (!productDetails) return false;
        if (productDetails.productType !== "variable") return isProductInStock;
        return isSkuInStock(currentSku);
    }, [productDetails, isProductInStock, currentSku, isSkuInStock]);

    const isSelectionPurchasable =
        productDetails?.productType === "variable"
            ? isCurrentSelectionInStock
            : isProductInStock;

    const isVariationOptionInStock = useCallback(
        (variationName: string, option: string): boolean => {
            if (!productDetails || productDetails.productType !== "variable")
                return true;

            const nextSelectedVariations = {
                ...selectedVariations,
                [variationName]: option,
            };

            return productDetails.skus.some((sku: any) => {
                const isMatch = sku.variation_options.every(
                    (variationOption: any) => {
                        const normalizedVariationName = normalizeVariationName(
                            variationOption.variation.name,
                        );
                        const selectedValue =
                            nextSelectedVariations[normalizedVariationName];
                        return (
                            !selectedValue ||
                            selectedValue === variationOption.value
                        );
                    },
                );

                if (!isMatch) return false;
                return isSkuInStock(sku);
            });
        },
        [productDetails, selectedVariations, isSkuInStock],
    );

    useEffect(() => {
        setIsDrawerOpen(false);
    }, [pathname, setIsDrawerOpen]);

    useEffect(() => {
        if (
            productDetails?.productType === "variable" &&
            productDetails.variations
        ) {
            const initialVariations: Record<string, string> = {};
            Object.entries(productDetails.variations).forEach(
                ([name, data]) => {
                    if (data.options.length > 0) {
                        initialVariations[name] = data.options[0];
                    }
                },
            );
            setSelectedVariations(initialVariations);
        }
    }, [productDetails]);

    useEffect(() => {
        const handleRouteChange = () => {
            setIsDrawerOpen(false);
        };

        window.addEventListener("popstate", handleRouteChange);

        return () => {
            window.removeEventListener("popstate", handleRouteChange);
        };
    }, [setIsDrawerOpen]);

    const handleVariationSelect = (variationName: string, value: string) => {
        setSelectedVariations((prev) => ({
            ...prev,
            [variationName]: value,
        }));
    };

    const handleAddToCart = useCallback(() => {
        if (productDetails?.productType === "variable" && !currentSku) {
            alert("Please select all options");
            return;
        }
        if (
            productDetails?.productType === "variable" &&
            !isCurrentSelectionInStock
        ) {
            alert("This variation is out of stock");
            return;
        }
        if (productDetails?.productType === "single" && !isProductInStock) {
            alert("This product is out of stock");
            return;
        }

        const productToAdd = {
            id: productDetails?.id,
            slug: productId,
            name: productDetails?.productName || "",
            price: currentPricing.displayPrice,
            image: productDetails?.image,
            category: productDetails?.category || "Products",
            brand:
                productDetails?.brand !== "N/A"
                    ? productDetails?.brand || ""
                    : "",
            imageHint: "product",
            quantity: quantity,
            ...(currentSku && {skuId: currentSku.id}),
            ...(selectedVariations && {variations: selectedVariations}),
        };

        addToCart(productToAdd);

        if (storefront?.facebook_pixel?.enabled) {
            trackAddToCart(
                {
                    id: productDetails?.id || "",
                    name: productDetails?.productName || "",
                    price: currentPricing.displayPrice,
                    currency: currencyCode,
                },
                storefront?.facebook_pixel?.pixels?.[0]?.test_event_code,
            );
        }

        if (storefront?.google_tag_manager?.enabled) {
            trackAddToCartDataLayer({
                id: productDetails?.id || "",
                name: productDetails?.productName || "",
                price: currentPricing.displayPrice,
                item_category: productDetails?.category || "",
                item_brand:
                    productDetails?.brand !== "N/A"
                        ? productDetails?.brand || ""
                        : "",
                currency: currencyCode,
                quantity,
            });
        }
    }, [
        productDetails,
        currentSku,
        productId,
        currentPricing,
        quantity,
        selectedVariations,
        addToCart,
        isCurrentSelectionInStock,
        isProductInStock,
        storefront?.google_tag_manager?.enabled,
        storefront?.facebook_pixel?.enabled,
        currencyCode,
    ]);

    const handleBuyNow = useCallback(async () => {
        if (isAddingToCart) return;

        if (productDetails?.productType === "variable" && !currentSku) {
            alert("Please select all options");
            return;
        }
        if (
            productDetails?.productType === "variable" &&
            !isCurrentSelectionInStock
        ) {
            alert("This variation is out of stock");
            return;
        }
        if (productDetails?.productType === "single" && !isProductInStock) {
            alert("This product is out of stock");
            return;
        }

        setIsAddingToCart(true);

        try {
            const productToAdd = {
                id: productDetails?.id,
                slug: productId,
                name: productDetails?.productName || "",
                price: currentPricing.displayPrice,
                image: productDetails?.image,
                category: productDetails?.category || "Products",
                brand:
                    productDetails?.brand !== "N/A"
                        ? productDetails?.brand || ""
                        : "",
                imageHint: "product",
                quantity: quantity,
                ...(currentSku && {skuId: currentSku.id}),
                ...(selectedVariations && {variations: selectedVariations}),
            };

            addToCart(productToAdd as any);

            await new Promise((resolve) => setTimeout(resolve, 100));

            router.push("/checkout");
        } catch (error) {
            console.error("Error adding to cart:", error);
            alert("Failed to add product to cart. Please try again.");
        } finally {
            setTimeout(() => {
                setIsAddingToCart(false);
            }, 1000);
        }
    }, [
        productDetails,
        currentSku,
        productId,
        currentPricing,
        quantity,
        selectedVariations,
        addToCart,
        router,
        isAddingToCart,
        isCurrentSelectionInStock,
        isProductInStock,
    ]);

    const handleWhatsAppOrder = useCallback(() => {
        const message = `Hi, I'm interested in ${productDetails?.productName}`;
        const whatsappUrl = `https://wa.me/${whatsappButtonNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank");
    }, [productDetails?.productName, whatsappButtonNumber]);

    const handleCallNow = useCallback(() => {
        window.location.href = `tel:${callButtonNumber.replace(/[^0-9]/g, "")}`;
    }, [callButtonNumber]);

    const isCartButtonEnabled = settings?.cart_button?.enabled !== false;

    useEffect(() => {
        if (!productDetails) return;

        if (storefront?.facebook_pixel?.enabled) {
            trackViewContent({
                id: productDetails.id,
                name: productDetails.productName,
                price: currentPricing.displayPrice,
                currency: currencyCode,
            });
        }

        if (storefront?.google_tag_manager?.enabled) {
            trackViewContentDataLayer({
                id: productDetails.id,
                name: productDetails.productName,
                price: currentPricing.displayPrice,
                item_category: productDetails.category || "",
                item_brand:
                    productDetails.brand !== "N/A"
                        ? productDetails.brand || ""
                        : "",
                currency: currencyCode,
            });
        }
    }, [
        productDetails,
        currentPricing,
        storefront?.google_tag_manager?.enabled,
        storefront?.facebook_pixel?.enabled,
        currencyCode,
    ]);

    if (!productDetails) {
        return (
            <div className="flex-grow flex items-center justify-center py-20">
                <div className="text-center">
                    <p className="text-gray-600">Product not found</p>
                    <Link
                        href="/"
                        className="mt-4 inline-block text-[#FF4D00] hover:underline">
                        Return to Home
                    </Link>
                </div>
            </div>
        );
    }

    const sideButtonType = (() => {
        if (isCartButtonEnabled && isSelectionPurchasable) return "cart";
        if (
            isSelectionPurchasable &&
            settings?.buy_now_button?.enabled !== false
        )
            return "buy";
        if (isWhatsappEnabled) return "whatsapp";
        if (isCallEnabled) return "call";
        return null;
    })();

    return (
        <main className="flex-grow [&_button:hover]:opacity-90">
            <div className="bg-[#F8F8F8] border border-gray-100">
                {Breadcrumb && (
                    <div className="container mx-auto px-4 py-3 flex items-center gap-2 text-[13px] text-gray-500">
                        <Link
                            href="/"
                            className="hover:text-black transition-colors">
                            Home
                        </Link>
                        <ChevronRight className="w-3 h-3" />
                        <span className="text-black font-medium line-clamp-1">
                            {productDetails.productName}
                        </span>
                    </div>
                )}
            </div>

            <div className="container mx-auto px-4 py-10 lg:py-14">
                <div className="mx-auto flex max-w-6xl flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
                    {/* PRODUCT GALLERY */}
                    <ProductGallery
                        productName={productDetails.productName}
                        productImages={productImages}
                        activeImage={activeImage}
                        setActiveImage={setActiveImage}
                    />

                    {/* PRODUCT DETAILED INFO & ACTIONS */}
                    <div className="w-full max-w-[520px] min-w-0 lg:pt-2">
                        <div className="flex flex-col gap-5">
                            {/* Product Info (Title, price, short desc) */}
                            <ProductInfo
                                productName={productDetails.productName}
                                isSelectionPurchasable={isSelectionPurchasable}
                                currencySymbol={currencySymbol}
                                displayPrice={currentPricing.displayPrice}
                                originalPrice={currentPricing.originalPrice}
                                shortDescription={
                                    productDetails.shortDescription
                                }
                            />

                            {/* Variant selection */}
                            <VariationSelector
                                variations={productDetails.variations}
                                selectedVariations={selectedVariations}
                                handleVariationSelect={handleVariationSelect}
                                isVariationOptionInStock={
                                    isVariationOptionInStock
                                }
                                currentSku={currentSku}
                                isCurrentSelectionInStock={
                                    isCurrentSelectionInStock
                                }
                            />

                            {/* Action Buttons */}
                            <ProductActions
                                isSelectionPurchasable={isSelectionPurchasable}
                                quantity={quantity}
                                setQuantity={setQuantity}
                                sideButtonType={sideButtonType}
                                cartButtonBgColor={cartButtonBgColor}
                                cartButtonTextColor={cartButtonTextColor}
                                cartButtonLabel={cartButtonLabel}
                                buyNowButtonBgColor={buyNowButtonBgColor}
                                buyNowButtonTextColor={buyNowButtonTextColor}
                                buyNowButtonLabel={buyNowButtonLabel}
                                whatsappButtonLabel={whatsappButtonLabel}
                                callButtonBgColor={callButtonBgColor}
                                callButtonTextColor={callButtonTextColor}
                                callButtonLabel={callButtonLabel}
                                handleAddToCart={handleAddToCart}
                                handleBuyNow={handleBuyNow}
                                handleWhatsAppOrder={handleWhatsAppOrder}
                                handleCallNow={handleCallNow}
                            />

                            {/* Secondary Actions & SKU identifier */}
                            <ProductSecondaryActions
                                sideButtonType={sideButtonType}
                                isSelectionPurchasable={isSelectionPurchasable}
                                buyNowButtonEnabled={
                                    settings?.buy_now_button?.enabled !== false
                                }
                                buyNowButtonBgColor={buyNowButtonBgColor}
                                buyNowButtonTextColor={buyNowButtonTextColor}
                                buyNowButtonLabel={buyNowButtonLabel}
                                isWhatsappEnabled={isWhatsappEnabled}
                                whatsappButtonLabel={whatsappButtonLabel}
                                isCallEnabled={isCallEnabled}
                                callButtonBgColor={callButtonBgColor}
                                callButtonTextColor={callButtonTextColor}
                                callButtonLabel={callButtonLabel}
                                currentSku={currentSku}
                                handleBuyNow={handleBuyNow}
                                handleWhatsAppOrder={handleWhatsAppOrder}
                                handleCallNow={handleCallNow}
                            />

                            {/* Product Long Description & Details */}
                            <ProductDescription
                                description={productDetails.description}
                                brand={productDetails.brand}
                                brandSlug={productDetails.brandSlug}
                                category={productDetails.category}
                                categorySlug={productDetails.categorySlug}
                            />
                        </div>
                    </div>
                </div>
                {/* RELATED PRODUCTS */}
                {relatedProductsSection?.enabled && relatedProductsPromise && (
                    <RelatedProductsSection
                        promise={relatedProductsPromise}
                        relatedProductsSection={relatedProductsSection}
                        relatedProductsTitle={relatedProductsTitle}
                    />
                )}
            </div>
        </main>
    );
}
