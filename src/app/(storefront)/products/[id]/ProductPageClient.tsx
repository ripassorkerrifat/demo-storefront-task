"use client";

import React, {useState, useEffect, useMemo, useRef, useCallback} from "react";
import Link from "next/link";
import {useParams, usePathname, useRouter} from "next/navigation";
import {
    ChevronRight,
    ShoppingBag,
    Minus,
    Plus,
    ZoomIn,
    ChevronLeft,
} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useCart} from "@/components/cart/CartContext";
import {cn} from "@/lib/utils";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {useGetProductDetails, useGetRelatedProducts} from "@/hooks/useProducts";
import {ProductCard} from "@/components/products/ProductCard";

import {useStoreFront} from "@/hooks/useStoreFront";
import {trackAddToCart, trackViewContent} from "@/lib/facebookPixel";
import {Product} from "@/types/product";
import {resolveProductInStock} from "@/lib/productStock";
import {FaWhatsapp} from "react-icons/fa6";
import {
    trackAddToCartDataLayer,
    trackViewContentDataLayer,
} from "@/lib/googleTagManager";

interface VariationOption {
    id: string;
    value: string;
    variation: {
        id: string;
        name: string;
    };
}
interface Sku {
    id: string;
    sku: string;
    price: number;
    discount_price?: number | null;
    total_stock_quantity?: number | null;
    parent_id?: string | null;
    purchase_price: number;
    profit: number;
    margin: number;
    allow_out_of_stock_orders: boolean;
    variation_options: VariationOption[];
}
interface ParentSku {
    id: string;
    allow_out_of_stock_orders?: boolean;
    total_stock_quantity?: number | null;
}
interface ProductDetails {
    id: string;
    name: string;
    image: string | null;
    image_thumbnail: string | null;
    product_type: "single" | "variable";
    short_description: string;
    description: string;
    category: {
        id: string;
        name: string;
        slug?: string;
    } | null;
    brand: {
        id: string;
        name: string;
        slug?: string;
    } | null;
    unit: {
        id: string;
        name: string;
        short_name: string;
        is_allow_decimal: boolean;
        base_unit_multiplier: number | null;
    } | null;
    price_range: {
        min: number;
        max: number;
    } | null;
    price: number;
    discount_price?: number | null;
    allow_out_of_stock_orders: boolean;
    skus: Sku[];
    parent?: {
        skus?: ParentSku[];
    } | null;
    images?: Array<{
        url: string;
        thumbnail_url: string;
        is_thumbnail: boolean;
        order: number;
    }>;
    alert_quantity?: number;
    status?: string;
}

interface StorefrontSettings {
    cart_button?: {
        enabled?: boolean;
        label?: string;
        colors?: {
            background?: string;
            text?: string;
        };
    };
    buy_now_button?: {
        enabled?: boolean;
        label?: string;
        colors?: {
            background?: string;
            text?: string;
        };
    };
    whatsapp_button?: {
        enabled?: boolean;
        label?: string;
        number?: string;
    };
    call_button?: {
        enabled?: boolean;
        label?: string;
        number?: string;
        colors?: {
            background?: string;
            text?: string;
        };
    };
}

interface StorefrontSection {
    type: string;
    enabled: boolean;
    settings?: {
        title?: string;
        limit?: string;
        order_by?: string;
    };
}

export const getDisplayPrice = (product: Product): number => {
    if (product.product_type === "variable" && product.price_range) {
        return product.price_range.min;
    }
    return product.price;
};

const normalizeVariationName = (variationName: string): string => {
    if (!variationName) return "";
    return (
        variationName[0]?.toUpperCase() + variationName.slice(1).toLowerCase()
    );
};

const ZoomableImage = ({src, alt}: {src: string; alt: string}) => {
    const [isZoomed, setIsZoomed] = useState(false);
    const [mousePosition, setMousePosition] = useState({x: 0, y: 0});
    const imageRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageRef.current) return;

        const {left, top, width, height} =
            imageRef.current.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;

        setMousePosition({x, y});
    };

    return (
        <div
            ref={imageRef}
            className="relative w-full max-h-[756px] overflow-hidden cursor-zoom-in"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}>
            <div className="relative w-full">
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-auto max-h-[756px] object-contain overflow-hidden transition-transform duration-200"
                    style={{
                        transform: isZoomed ? "scale(2.5)" : "scale(1)",
                        transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    }}
                />
                {isZoomed && (
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <ZoomIn className="w-3 h-3" />
                        <span>Zoomed</span>
                    </div>
                )}
            </div>
        </div>
    );
};

interface ProductPageClientProps {
    initialProduct?: any;
    initialRelatedProducts?: any;
    initialStorefrontProduct?: any;
}

export default function ProductPageClient({
    initialProduct,
    initialRelatedProducts,
    initialStorefrontProduct,
}: ProductPageClientProps) {
    const {id} = useParams();
    const productId = id as string;

    const {
        data: productItem,
        isFetching,
        isPending,
    } = useGetProductDetails(productId!, {
        enabled: !!productId,
        initialData: initialProduct || undefined,
    });

    const {data: relatedProductsData, isLoading: relatedLoading} =
        useGetRelatedProducts(productId!, {
            enabled: !!productId,
            initialData: initialRelatedProducts || undefined,
        });

    const storefrontProduct = initialStorefrontProduct;

    const {data: storefront} = useStoreFront();
    const currencySymbol =
        storefront?.settings?.currency_info?.currency_symbol || "৳";
    const currencyCode = storefront?.settings?.currency_info?.currency || "BDT";

    const Breadcrumb = storefront?.settings?.features?.breadcrumb ?? true;

    const settings: StorefrontSettings = storefrontProduct?.settings || {};
    const sections: StorefrontSection[] = storefrontProduct?.sections || [];

    const relatedProductsSection = sections.find(
        (section) =>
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
        if (!productItem) return null;

        const item = productItem as ProductDetails;

        const variations: Record<string, {id: string; options: string[]}> = {};

        if (item.product_type === "variable" && item.skus) {
            item.skus.forEach((sku) => {
                sku.variation_options.forEach((opt) => {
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

        const skuMap = new Map<string, Sku>();
        if (item.product_type === "variable" && item.skus) {
            item.skus.forEach((sku) => {
                const key = sku.variation_options
                    .sort((a, b) =>
                        a.variation.name.localeCompare(b.variation.name),
                    )
                    .map((opt) => opt.value)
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
    }, [productItem]);

    const relatedProducts = useMemo(() => {
        if (!relatedProductsData) return [];

        let productsArray: any[] = [];

        if (Array.isArray(relatedProductsData)) {
            productsArray = relatedProductsData;
        } else if (
            relatedProductsData.data &&
            Array.isArray(relatedProductsData.data)
        ) {
            productsArray = relatedProductsData.data;
        } else if (
            relatedProductsData.products &&
            Array.isArray(relatedProductsData.products)
        ) {
            productsArray = relatedProductsData.products;
        }

        let limitedProducts = productsArray;
        if (relatedProductsSection?.settings?.limit) {
            const limit = parseInt(relatedProductsSection.settings.limit, 10);
            if (!isNaN(limit) && limit > 0) {
                limitedProducts = productsArray.slice(0, limit);
            }
        }

        if (relatedProductsSection?.settings?.order_by) {
            const orderBy = relatedProductsSection.settings.order_by;
            if (orderBy === "oldest") {
                limitedProducts = [...limitedProducts].reverse();
            }
        }

        return limitedProducts.map((product: any) => ({
            id: product.id,
            name: product.name,
            slug: product.slug,
            category: product.category?.name || "Products",
            price: getDisplayPrice(product),
            discount_price: product.discount_price ?? null,
            image: product.image,
            description: product.short_description || product.description,
            imageHint: product.category?.name?.toLowerCase() || "product",
            product_type: product.product_type,
            skus: product.skus,
            inStock: resolveProductInStock(product),
        }));
    }, [relatedProductsData, relatedProductsSection]);

    const router = useRouter();
    const {addToCart, setIsDrawerOpen, isDrawerOpen} = useCart();
    const [quantity, setQuantity] = useState(1);
    const [selectedVariations, setSelectedVariations] = useState<
        Record<string, string>
    >({});
    const [activeImage, setActiveImage] = useState(0);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [hasDescriptionOverflow, setHasDescriptionOverflow] = useState(false);
    const descriptionRef = useRef<HTMLDivElement>(null);

    const sliderRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const pathname = usePathname();

    const productImages = useMemo(() => {
        if (productDetails?.images && productDetails.images.length > 0) {
            return productDetails.images.map((img) => img.url);
        }
        if (productDetails?.image) {
            return [productDetails.image];
        }
        return [];
    }, [productDetails]);

    useEffect(() => {
        setActiveImage(0);
    }, [productId, productImages.length]);

    useEffect(() => {
        setIsDescriptionExpanded(false);
    }, [productDetails?.description]);

    useEffect(() => {
        if (isDescriptionExpanded) return;

        const descriptionEl = descriptionRef.current;
        if (!descriptionEl) {
            setHasDescriptionOverflow(false);
            return;
        }

        const checkOverflow = () => {
            setHasDescriptionOverflow(
                descriptionEl.scrollHeight > descriptionEl.clientHeight + 1,
            );
        };

        const rafId = window.requestAnimationFrame(checkOverflow);
        window.addEventListener("resize", checkOverflow);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", checkOverflow);
        };
    }, [productDetails?.description, isDescriptionExpanded]);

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
        return new Map(parentSkus.map((sku) => [sku.id, sku]));
    }, [productDetails]);

    const isSkuInStock = useCallback(
        (sku: Sku | null | undefined) => {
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
        return resolveProductInStock(productItem as any);
    }, [productItem]);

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

            return productDetails.skus.some((sku) => {
                const isMatch = sku.variation_options.every(
                    (variationOption) => {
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

    const checkScrollButtons = useCallback(() => {
        if (sliderRef.current) {
            const {scrollLeft, scrollWidth, clientWidth} = sliderRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
        }
    }, []);

    const scroll = useCallback(
        (direction: "left" | "right") => {
            if (sliderRef.current) {
                const scrollAmount = 400;
                const newScrollPosition =
                    direction === "left"
                        ? sliderRef.current.scrollLeft - scrollAmount
                        : sliderRef.current.scrollLeft + scrollAmount;

                sliderRef.current.scrollTo({
                    left: newScrollPosition,
                    behavior: "smooth",
                });

                setTimeout(() => {
                    checkScrollButtons();
                }, 300);
            }
        },
        [checkScrollButtons],
    );

    const handleScroll = useCallback(() => {
        checkScrollButtons();
    }, [checkScrollButtons]);

    useEffect(() => {
        const handleRouteChange = () => {
            setIsDrawerOpen(false);
        };

        window.addEventListener("popstate", handleRouteChange);

        return () => {
            window.removeEventListener("popstate", handleRouteChange);
        };
    }, [setIsDrawerOpen]);

    useEffect(() => {
        const slider = sliderRef.current;
        if (slider) {
            slider.addEventListener("scroll", handleScroll);
            setTimeout(checkScrollButtons, 100);

            return () => {
                slider.removeEventListener("scroll", handleScroll);
            };
        }
    }, [handleScroll, checkScrollButtons]);

    useEffect(() => {
        if (relatedProducts.length > 0) {
            setTimeout(checkScrollButtons, 100);
        }
    }, [relatedProducts, checkScrollButtons]);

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

        addToCart(productToAdd as any);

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

    if (isPending || isFetching) {
        return (
            <main className="flex-grow [&_button:hover]:opacity-90">
                {Breadcrumb && (
                    <div className="bg-[#F8F8F8] border border-[#0000000F]">
                        <div className="container mx-auto px-4 py-3 flex items-center gap-2">
                            <div className="h-3 w-10 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 w-3 bg-gray-200 rounded animate-pulse" />
                            <div className="h-3 w-40 bg-gray-200 rounded animate-pulse" />
                        </div>
                    </div>
                )}

                <div className="container mx-auto px-4 py-10 lg:py-14">
                    <div className="mx-auto flex max-w-6xl flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
                        {/* Image skeleton */}
                        <div className="flex w-full max-w-[489px] flex-col gap-6 lg:flex-shrink-0">
                            <div className="w-full max-h-[756px] min-h-[600px] bg-gray-200 rounded-2xl lg:rounded-3xl animate-pulse" />
                            <div className="flex gap-3">
                                {[...Array(4)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-gray-200 animate-pulse flex-shrink-0"
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Info skeleton */}
                        <div className="w-full max-w-[520px] flex flex-col gap-5 lg:pt-2">
                            <div className="h-8 w-3/4 bg-gray-200 rounded animate-pulse" />
                            <div className="h-6 w-1/3 bg-gray-200 rounded animate-pulse" />
                            <div className="space-y-2">
                                <div className="h-4 w-full bg-gray-200 rounded animate-pulse" />
                                <div className="h-4 w-5/6 bg-gray-200 rounded animate-pulse" />
                                <div className="h-4 w-4/6 bg-gray-200 rounded animate-pulse" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <div className="h-[50px] w-[130px] bg-gray-200 rounded-[12px] animate-pulse" />
                                <div className="h-[50px] flex-1 bg-gray-200 rounded-[12px] animate-pulse" />
                            </div>
                            <div className="h-[50px] w-full bg-gray-200 rounded-[12px] animate-pulse" />
                            <div className="h-[50px] w-full bg-gray-200 rounded-[12px] animate-pulse" />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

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
                    <div className="flex w-full max-w-[489px] flex-col gap-6 lg:sticky lg:top-28 lg:flex-shrink-0">
                        <div className="w-full max-h-[756px] bg-gray-50 rounded-2xl lg:rounded-3xl overflow-hidden border border-gray-100 shadow-sm lg:shadow-md">
                            {productImages[activeImage] ? (
                                <ZoomableImage
                                    src={productImages[activeImage]}
                                    alt={productDetails.productName}
                                />
                            ) : (
                                <div className="flex items-center justify-center min-h-[450px] bg-gray-200">
                                    <span className="text-gray-400 text-[16px]">
                                        No Image
                                    </span>
                                </div>
                            )}
                        </div>

                        {productImages.length > 0 && (
                            <div className="w-full overflow-hidden">
                                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                                    {productImages.map((img, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => setActiveImage(idx)}
                                            className={cn(
                                                "w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer shadow-sm",
                                                activeImage === idx
                                                    ? "border-[#FF4D00]"
                                                    : "border-transparent bg-gray-100",
                                            )}>
                                            <img
                                                src={img}
                                                alt={`Thumbnail ${idx}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="w-full max-w-[520px] min-w-0 lg:pt-2">
                        <div className="flex flex-col gap-5">
                            <h1 className="w-full text-[24px] md:text-[28px] lg:text-[28px] font-[600] text-black leading-snug">
                                {productDetails?.productName}
                            </h1>

                            <div className="w-full">
                                {!isSelectionPurchasable ? (
                                    <span className="text-xl font-bold text-gray-500">
                                        Out of Stock
                                    </span>
                                ) : currentPricing.displayPrice === 0 ? (
                                    <span className="text-xl font-bold text-green-600">
                                        Free
                                    </span>
                                ) : (
                                    <div className="flex w-full items-baseline gap-3 flex-wrap">
                                        <span className="text-[18px] font-bold text-[#000000]">
                                            {currencySymbol}
                                            {currentPricing.displayPrice.toLocaleString()}
                                        </span>
                                        {currentPricing.originalPrice !=
                                            null && (
                                            <span className="text-[18px] text-gray-400 line-through">
                                                {currencySymbol}
                                                {currentPricing.originalPrice.toLocaleString()}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            {productDetails.shortDescription && (
                                <div
                                    className="w-full text-sm text-gray-600 leading-relaxed"
                                    dangerouslySetInnerHTML={{
                                        __html: productDetails.shortDescription,
                                    }}
                                />
                            )}

                            {productDetails.productType === "variable" && (
                                <div className="space-y-5 pt-2 w-full">
                                    {Object.entries(
                                        productDetails.variations,
                                    ).map(([variationName, variationData]) => (
                                        <div
                                            key={variationName}
                                            className="space-y-2">
                                            <p className="text-[14px] font-semibold">
                                                {variationName}
                                            </p>

                                            <div className="flex flex-wrap gap-2">
                                                {variationData.options.map(
                                                    (option) =>
                                                        (() => {
                                                            const optionInStock =
                                                                isVariationOptionInStock(
                                                                    variationName,
                                                                    option,
                                                                );
                                                            const isSelected =
                                                                selectedVariations[
                                                                    variationName
                                                                ] === option;

                                                            return (
                                                                <button
                                                                    key={option}
                                                                    onClick={() =>
                                                                        handleVariationSelect(
                                                                            variationName,
                                                                            option,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        !optionInStock
                                                                    }
                                                                    className={cn(
                                                                        "px-4 h-9 rounded-[12px] text-[13px] font-[500] border transition bg-white",
                                                                        isSelected
                                                                            ? "border-gray-800 text-gray-900"
                                                                            : optionInStock
                                                                              ? "border-transparent bg-[#F5F5F5] text-gray-700 hover:border-gray-300"
                                                                              : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed",
                                                                    )}>
                                                                    {option}
                                                                </button>
                                                            );
                                                        })(),
                                                )}
                                            </div>
                                            {currentSku &&
                                                !isCurrentSelectionInStock &&
                                                selectedVariations[
                                                    variationName
                                                ] && (
                                                    <p className="text-xs text-red-500">
                                                        Selected option is out
                                                        of stock.
                                                    </p>
                                                )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="space-y-4 pt-2 w-full">
                                <div className="flex gap-3 flex-wrap sm:flex-nowrap">
                                    {isSelectionPurchasable && (
                                        <div className="inline-flex items-center border border-gray-200 rounded-[12px] h-[50px] px-5 gap-2">
                                            <button
                                                onClick={() =>
                                                    setQuantity(
                                                        Math.max(
                                                            1,
                                                            quantity - 1,
                                                        ),
                                                    )
                                                }>
                                                <Minus className="w-4 h-4" />
                                            </button>

                                            <span className="w-10 text-center text-sm font-bold">
                                                {quantity}
                                            </span>

                                            <button
                                                onClick={() =>
                                                    setQuantity(quantity + 1)
                                                }>
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}

                                    {sideButtonType === "cart" && (
                                        <Button
                                            onClick={handleAddToCart}
                                            className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px]"
                                            style={{
                                                backgroundColor:
                                                    cartButtonBgColor,
                                                color: cartButtonTextColor,
                                            }}>
                                            <ShoppingBag className="w-4 h-4 mr-1" />
                                            {cartButtonLabel}
                                        </Button>
                                    )}

                                    {sideButtonType === "buy" && (
                                        <Button
                                            onClick={handleBuyNow}
                                            className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px] animate-pulse-scale"
                                            style={{
                                                backgroundColor:
                                                    buyNowButtonBgColor,
                                                color: buyNowButtonTextColor,
                                            }}>
                                            <ShoppingBag className="w-4 h-4 mr-1" />
                                            {buyNowButtonLabel}
                                        </Button>
                                    )}

                                    {sideButtonType === "whatsapp" && (
                                        <Button
                                            onClick={handleWhatsAppOrder}
                                            className="flex-1 h-[50px] min-w-[220px] text-sm rounded-[12px] w-full !bg-[#19E561] hover:!bg-[#19E561] !text-[#010101] hover:!text-[#010101] font-[600]">
                                            <FaWhatsapp className="w-8 h-8 mr-1" />
                                            {whatsappButtonLabel}
                                        </Button>
                                    )}

                                    {sideButtonType === "call" && (
                                        <Button
                                            onClick={handleCallNow}
                                            className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px]"
                                            style={{
                                                backgroundColor:
                                                    callButtonBgColor,
                                                color: callButtonTextColor,
                                            }}>
                                            <ShoppingBag className="w-4 h-4 mr-1" />
                                            {callButtonLabel}
                                        </Button>
                                    )}
                                </div>

                                {sideButtonType !== "buy" &&
                                    isSelectionPurchasable &&
                                    settings?.buy_now_button?.enabled !==
                                        false && (
                                        <Button
                                            onClick={handleBuyNow}
                                            className="w-full h-[50px] rounded-[12px] font-[600] animate-pulse-scale"
                                            style={{
                                                backgroundColor:
                                                    buyNowButtonBgColor,
                                                color: buyNowButtonTextColor,
                                            }}>
                                            {buyNowButtonLabel}
                                        </Button>
                                    )}

                                {sideButtonType !== "whatsapp" &&
                                    isWhatsappEnabled && (
                                        <Button
                                            onClick={handleWhatsAppOrder}
                                            className="w-full h-[50px] rounded-[12px] bg-[#19E561] hover:bg-[#19E561] text-[#010101] hover:text-[#010101] font-[600]">
                                            <FaWhatsapp className="w-8 h-8 mr-1" />
                                            {whatsappButtonLabel}
                                        </Button>
                                    )}

                                {sideButtonType !== "call" && isCallEnabled && (
                                    <Button
                                        onClick={handleCallNow}
                                        className="w-full h-[50px] rounded-[12px]"
                                        style={{
                                            backgroundColor: callButtonBgColor,
                                            color: callButtonTextColor,
                                        }}>
                                        {callButtonLabel}
                                    </Button>
                                )}
                            </div>

                            {currentSku && (
                                <div className="pt-3 border-t border-gray-100 w-full">
                                    <p className="text-xs text-gray-500">
                                        SKU: {currentSku.sku}
                                    </p>
                                </div>
                            )}

                            <div className="pt-4 md:pt-6 space-y-2 w-full">
                                {productDetails.description &&
                                    productDetails.description.length > 0 && (
                                        <div className="w-full">
                                            <div
                                                ref={descriptionRef}
                                                className="text-gray-600 text-sm leading-relaxed overflow-hidden transition-all duration-300"
                                                style={
                                                    isDescriptionExpanded
                                                        ? undefined
                                                        : {
                                                              display:
                                                                  "-webkit-box",
                                                              WebkitLineClamp: 5,
                                                              WebkitBoxOrient:
                                                                  "vertical",
                                                              overflow:
                                                                  "hidden",
                                                          }
                                                }
                                                dangerouslySetInnerHTML={{
                                                    __html: productDetails.description,
                                                }}
                                            />
                                            {hasDescriptionOverflow && (
                                                <button
                                                    onClick={() =>
                                                        setIsDescriptionExpanded(
                                                            (prev) => !prev,
                                                        )
                                                    }
                                                    className="mt-4 flex items-center gap-1 text-[14px] font-semibold text-gray-700 hover:text-black transition-colors">
                                                    {isDescriptionExpanded
                                                        ? "See Less"
                                                        : "See More"}
                                                    <ChevronRight
                                                        className={cn(
                                                            "w-4 h-4 transition-transform",
                                                            isDescriptionExpanded
                                                                ? "-rotate-90"
                                                                : "rotate-90",
                                                        )}
                                                    />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                <Accordion
                                    type="single"
                                    collapsible
                                    className="w-full">
                                    {(productDetails.brand !== "N/A" ||
                                        productDetails.category !== "N/A") && (
                                        <AccordionItem
                                            value="details"
                                            className="border-none">
                                            <AccordionTrigger className="text-[13px] md:text-[14px] font-bold tracking-wider py-4 md:py-5 hover:no-underline text-gray-700">
                                                Product Details
                                            </AccordionTrigger>
                                            <AccordionContent className="text-gray-600 text-sm">
                                                <div className="space-y-1">
                                                    {productDetails.brand !==
                                                        "N/A" && (
                                                        <p>
                                                            <span className="font-medium">
                                                                Brand:
                                                            </span>{" "}
                                                            {productDetails.brandSlug ? (
                                                                <Link
                                                                    href={`/brands/${productDetails.brandSlug}`}
                                                                    className="text-[#FF4D00] hover:underline">
                                                                    {
                                                                        productDetails.brand
                                                                    }
                                                                </Link>
                                                            ) : (
                                                                productDetails.brand
                                                            )}
                                                        </p>
                                                    )}
                                                    {productDetails.category !==
                                                        "N/A" && (
                                                        <p>
                                                            <span className="font-medium">
                                                                Category:
                                                            </span>{" "}
                                                            {productDetails.categorySlug ? (
                                                                <Link
                                                                    href={`/categories/${productDetails.categorySlug}`}
                                                                    className="text-[#FF4D00] hover:underline">
                                                                    {
                                                                        productDetails.category
                                                                    }
                                                                </Link>
                                                            ) : (
                                                                productDetails.category
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    )}
                                </Accordion>
                            </div>
                        </div>
                    </div>
                </div>
                {relatedProductsSection?.enabled &&
                    relatedProducts.length > 0 && (
                        <div className="mt-16 lg:mt-24 space-y-6 lg:space-y-10 max-w-6xl mx-auto w-full">
                            <div className="flex items-center justify-between border-b pb-3 lg:pb-4">
                                <h2 className="text-xl lg:text-2xl font-bold text-black uppercase tracking-tight">
                                    {relatedProductsTitle}
                                </h2>
                                {relatedProducts.length > 4 && (
                                    <div className="hidden lg:flex gap-2">
                                        <button
                                            onClick={() => scroll("left")}
                                            disabled={!canScrollLeft}
                                            className={cn(
                                                "w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center transition-colors",
                                                canScrollLeft
                                                    ? "hover:bg-gray-200 text-gray-700 cursor-pointer"
                                                    : "text-gray-400 cursor-not-allowed opacity-80",
                                            )}
                                            aria-label="Scroll left">
                                            <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5" />
                                        </button>
                                        <button
                                            onClick={() => scroll("right")}
                                            disabled={!canScrollRight}
                                            className={cn(
                                                "w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-[#F3F4F6] flex items-center justify-center transition-colors",
                                                canScrollRight
                                                    ? "hover:bg-gray-200 text-gray-700 cursor-pointer"
                                                    : "text-gray-400 cursor-not-allowed opacity-80",
                                            )}
                                            aria-label="Scroll right">
                                            <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {relatedLoading ? (
                                <div className="flex justify-center py-12">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#FF4D00]"></div>
                                </div>
                            ) : relatedProducts.length > 0 ? (
                                <>
                                    <div className="grid grid-cols-2 gap-4 lg:hidden max-w-4xl mx-auto">
                                        {relatedProducts.map((p) => (
                                            <ProductCard
                                                key={p.id}
                                                product={p as any}
                                            />
                                        ))}
                                    </div>

                                    <div className="hidden lg:block relative">
                                        <div
                                            ref={sliderRef}
                                            className="flex gap-6 overflow-x-auto scroll-smooth scrollbar-hide pb-4"
                                            style={{
                                                scrollbarWidth: "none",
                                                msOverflowStyle: "none",
                                            }}>
                                            {relatedProducts.map((p) => (
                                                <div
                                                    key={p.id}
                                                    className="flex-shrink-0 w-[calc(25%-18px)] min-w-[250px]">
                                                    <ProductCard
                                                        key={p.id}
                                                        product={p as any}
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        {relatedProducts.length > 4 && (
                                            <div className="lg:hidden flex justify-center mt-4 gap-2">
                                                <div className="text-xs text-gray-400 flex items-center gap-1">
                                                    <span className="animate-pulse">
                                                        ←
                                                    </span>
                                                    <span>
                                                        Swipe to see more
                                                    </span>
                                                    <span className="animate-pulse">
                                                        →
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="text-center py-12 text-gray-500">
                                    <p>No related products found.</p>
                                </div>
                            )}
                        </div>
                    )}
            </div>
        </main>
    );
}
