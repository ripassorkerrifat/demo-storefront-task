"use client";

import React, {
    useMemo,
    useRef,
    useState,
    useCallback,
    useEffect,
    use,
    Suspense,
    FC,
} from "react";
import {ChevronRight, ChevronLeft} from "lucide-react";
import {cn} from "@/lib/utils";
import {ProductCard} from "@/components/products/ProductCard";
import {resolveProductInStock, getDisplayPrice} from "@/lib/productStock";

export const RelatedProductsSkeleton: FC = () => (
    <div className="mt-16 lg:mt-24 space-y-6 lg:space-y-10 max-w-6xl mx-auto w-full animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-6" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
                <div
                    key={i}
                    className="bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm flex flex-col">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-3 space-y-2 flex flex-col items-center">
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                        <div className="h-4 bg-gray-200 rounded w-1/2" />
                    </div>
                    <div className="p-4 pt-0">
                        <div className="h-[38px] bg-gray-200 rounded-[9px] w-full" />
                    </div>
                </div>
            ))}
        </div>
    </div>
);

interface RelatedProductsSectionProps {
    promise: Promise<any>;
    relatedProductsSection: any;
    relatedProductsTitle: string;
}

const RelatedProductsList: FC<RelatedProductsSectionProps> = ({
    promise,
    relatedProductsSection,
    relatedProductsTitle,
}) => {
    const rawRelated = use(promise);

    const relatedProducts = useMemo(() => {
        if (!rawRelated) return [];

        let productsArray: any[] = [];
        if (Array.isArray(rawRelated)) {
            productsArray = rawRelated;
        } else if (rawRelated.data && Array.isArray(rawRelated.data)) {
            productsArray = rawRelated.data;
        } else if (rawRelated.products && Array.isArray(rawRelated.products)) {
            productsArray = rawRelated.products;
        }

        let limitedProducts = productsArray;
        if (relatedProductsSection?.settings?.limit) {
            const limit = parseInt(
                String(relatedProductsSection.settings.limit),
                10,
            );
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
            parent: product.parent || null,
            inStock: resolveProductInStock(product),
        }));
    }, [rawRelated, relatedProductsSection]);

    const sliderRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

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

    if (!relatedProducts || relatedProducts.length === 0) {
        return null;
    }

    return (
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

            <div className="grid grid-cols-2 gap-4 lg:hidden max-w-4xl mx-auto">
                {relatedProducts.map((p: any) => (
                    <ProductCard key={p.id} product={p as any} />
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
                            <ProductCard key={p.id} product={p as any} />
                        </div>
                    ))}
                </div>

                {relatedProducts.length > 4 && (
                    <div className="lg:hidden flex justify-center mt-4 gap-2">
                        <div className="text-xs text-gray-400 flex items-center gap-1">
                            <span className="animate-pulse">←</span>
                            <span>Swipe to see more</span>
                            <span className="animate-pulse">→</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const RelatedProductsSection: FC<RelatedProductsSectionProps> = ({
    promise,
    relatedProductsSection,
    relatedProductsTitle,
}) => {
    return (
        <Suspense fallback={<RelatedProductsSkeleton />}>
            <RelatedProductsList
                promise={promise}
                relatedProductsSection={relatedProductsSection}
                relatedProductsTitle={relatedProductsTitle}
            />
        </Suspense>
    );
};
