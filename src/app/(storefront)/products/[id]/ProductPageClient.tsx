"use client";

import React, {useState, useEffect, useMemo, useRef, useCallback} from "react";
import Link from "next/link";
import {useParams, usePathname, useRouter} from "next/navigation";
import {ChevronRight, ChevronLeft} from "lucide-react";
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

import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {trackAddToCart, trackViewContent} from "@/lib/facebookPixel";
import {Product, ProductDetail} from "@/types/product";
import {resolveProductInStock} from "@/lib/productStock";
import {FaWhatsapp} from "react-icons/fa6";
import {
    trackAddToCartDataLayer,
    trackViewContentDataLayer,
} from "@/lib/googleTagManager";

// Sub-components
import {ProductGallery} from "@/components/products/detail/ProductGallery";
import {ProductInfo} from "@/components/products/detail/ProductInfo";
import {VariationSelector} from "@/components/products/detail/VariationSelector";
import {ProductActions} from "@/components/products/detail/ProductActions";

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

// Storefront-level product config returned by the storefront product endpoint
// (separate from the catalog Product — contains button labels, colors, sections)
interface StorefrontProductConfig {
    settings?: {
        cart_button?: { label?: string; enabled?: boolean; colors?: { background?: string; text?: string } };
        buy_now_button?: { label?: string; enabled?: boolean; colors?: { background?: string; text?: string } };
        whatsapp_button?: { label?: string; number?: string; enabled?: boolean };
        call_button?: { label?: string; number?: string; enabled?: boolean; colors?: { background?: string; text?: string } };
    };
    sections?: Array<{
        id?: string;
        type?: string;
        enabled?: boolean;
        settings?: { title?: string; [key: string]: unknown };
        [key: string]: unknown;
    }>;
}

interface ProductPageClientProps {
    initialProduct?: ProductDetail;
    initialRelatedProducts?: ProductDetail[];
    initialStorefrontProduct?: StorefrontProductConfig;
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
        if (!productItem) return null;

        const item = productItem as any;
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
    }, [productItem]);

    const relatedProducts = useMemo(() => {
        const rawRelated = relatedProductsData as any;
        if (!rawRelated) return [];

        let productsArray: any[] = [];

        if (Array.isArray(rawRelated)) {
            productsArray = rawRelated;
        } else if (
            rawRelated.data &&
            Array.isArray(rawRelated.data)
        ) {
            productsArray = rawRelated.data;
        } else if (
            rawRelated.products &&
            Array.isArray(rawRelated.products)
        ) {
            productsArray = rawRelated.products;
        }

        let limitedProducts = productsArray;
        if (relatedProductsSection?.settings?.limit) {
            const limit = parseInt(String(relatedProductsSection.settings.limit), 10);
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

                            {/* Secondary Buttons (For items not set as primary button type) */}
                            <div className="space-y-4 pt-1 w-full">
                                {sideButtonType !== "buy" &&
                                    isSelectionPurchasable &&
                                    settings?.buy_now_button?.enabled !==
                                        false && (
                                        <button
                                            onClick={handleBuyNow}
                                            type="button"
                                            className="w-full h-[50px] rounded-[12px] font-[600] animate-pulse-scale flex items-center justify-center text-sm"
                                            style={{
                                                backgroundColor:
                                                    buyNowButtonBgColor ||
                                                    "#000000",
                                                color:
                                                    buyNowButtonTextColor ||
                                                    "#ffffff",
                                            }}>
                                            {buyNowButtonLabel}
                                        </button>
                                    )}

                                {sideButtonType !== "whatsapp" &&
                                    isWhatsappEnabled && (
                                        <button
                                            onClick={handleWhatsAppOrder}
                                            type="button"
                                            className="w-full h-[50px] rounded-[12px] bg-[#19E561] hover:bg-[#19E561] text-[#010101] hover:text-[#010101] font-[600] flex items-center justify-center text-sm gap-2">
                                            <FaWhatsapp className="w-6 h-6" />
                                            {whatsappButtonLabel}
                                        </button>
                                    )}

                                {sideButtonType !== "call" && isCallEnabled && (
                                    <button
                                        onClick={handleCallNow}
                                        type="button"
                                        className="w-full h-[50px] rounded-[12px] flex items-center justify-center text-sm font-semibold border"
                                        style={{
                                            backgroundColor:
                                                callButtonBgColor || "#ffffff",
                                            color:
                                                callButtonTextColor ||
                                                "#000000",
                                            borderColor: callButtonBgColor
                                                ? "transparent"
                                                : "#e5e7eb",
                                        }}>
                                        {callButtonLabel}
                                    </button>
                                )}
                            </div>

                            {/* Sku identifier */}
                            {currentSku && (
                                <div className="pt-3 border-t border-gray-100 w-full">
                                    <p className="text-xs text-gray-500">
                                        SKU: {currentSku.sku}
                                    </p>
                                </div>
                            )}

                            {/* Product Long Description */}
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
                                                    type="button"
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

                                {/* Accordion for Brand & Category Details */}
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

                {/* RELATED PRODUCTS */}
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
                                        {relatedProducts.map((p: any) => (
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
                                            {relatedProducts.map((p: any) => (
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
