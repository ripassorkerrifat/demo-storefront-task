"use client";

import React, {useMemo, useEffect, useRef, useCallback, useState} from "react";
import {Product} from "@/types/product";
import {ProductCard} from "@/components/products/ProductCard";
import {resolveProductInStock} from "@/lib/productStock";
import {useInfiniteProducts} from "@/hooks/useProducts";
import {DEFAULT_PAGE_SIZE} from "@/core/constants";

interface AllProductsClientProps {
    initialProductsData: any;
    categoryFilter: string;
    initialSort: string;
    limit: number | null;
}

type SortOption = {
    value: string;
    label: string;
};

const SORT_OPTIONS: SortOption[] = [
    {value: "latest", label: "Latest"},
    {value: "oldest", label: "Oldest"},
    {value: "random", label: "Random"},
    {value: "best_selling", label: "Best Selling"},
    {value: "price_low_to_high", label: "Price: Low to High"},
    {value: "price_high_to_low", label: "Price: High to Low"},
];

const getDisplayPrice = (product: Product): number => {
    if (product?.product_type === "variable" && product?.price_range) {
        return product?.price_range.min;
    }
    return product?.price;
};

const isProductInStock = (product: Product): boolean => {
    return resolveProductInStock(product as any);
};

export default function AllProductsClient({
    initialProductsData,
    categoryFilter,
    initialSort,
    limit,
}: AllProductsClientProps) {
    const loaderRef = useRef<HTMLDivElement | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const [isLastPage, setIsLastPage] = useState(false);
    const [selectedSort, setSelectedSort] = useState<string>(
        initialSort || "latest",
    );

    const isInfiniteMode = !limit || limit === 0;
    const pageSize = isInfiniteMode ? DEFAULT_PAGE_SIZE : limit || DEFAULT_PAGE_SIZE;

    const {
        data,
        isLoading,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteProducts(pageSize, categoryFilter || "", selectedSort, {
        initialData:
            initialProductsData && selectedSort === (initialSort || "latest")
                ? {
                      pages: [initialProductsData],
                      pageParams: [1],
                  }
                : undefined,
    });


    useEffect(() => {
        setIsLastPage(false);
    }, [selectedSort]);

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedSort(e.target.value);
    };

    const allProducts = useMemo(() => {
        if (!data) return [];
        const products = data?.pages.flatMap((page) => page?.data ?? []);
        const unique: Product[] = [];
        const seen = new Set();

        for (const p of products) {
            if (!seen.has(p?.id)) {
                seen.add(p?.id);
                unique.push(p);
            }
        }

        return unique;
    }, [data]);

    const displayedProducts = useMemo(() => {
        if (isInfiniteMode) {
            return allProducts;
        }
        return allProducts.slice(0, limit!);
    }, [allProducts, isInfiniteMode, limit]);

    const mappedProductsCache = useRef<Record<string, any>>({});

    const mappedProducts = useMemo(() => {
        return displayedProducts.map((product) => {
            if (!product?.id) return product;

            // Reuse exact same object reference if it was already mapped to prevent re-renders
            if (mappedProductsCache.current[product.id]) {
                return mappedProductsCache.current[product.id];
            }

            const mapped = {
                id: product?.id,
                name: product?.name,
                slug: product?.slug,
                price: getDisplayPrice(product),
                image_thumbnail: product?.image_thumbnail ?? product?.image ?? "",
                image: product?.image ?? product?.image_thumbnail ?? "",
                description:
                    product?.short_description || product?.description || "",
                productType: product?.product_type,
                discount_price: (product as any)?.discount_price ?? null,
                priceRange: product?.price_range,
                discount_price_range:
                    (product as any)?.discount_price_range ?? null,
                skus: product?.skus,
                inStock: isProductInStock(product),
                allowOutOfStockOrders: product?.allow_out_of_stock_orders,
            };

            mappedProductsCache.current[product.id] = mapped;
            return mapped;
        });
    }, [displayedProducts]);

    const filteredProducts = useMemo(() => {
        if (!categoryFilter) return mappedProducts;
        return mappedProducts.filter((p) =>
            p.name.toLowerCase().includes(categoryFilter.toLowerCase()),
        );
    }, [mappedProducts, categoryFilter]);

    // Clear mapping cache when query parameters (like sort or search) change to prevent stale data memory
    useEffect(() => {
        mappedProductsCache.current = {};
    }, [selectedSort, categoryFilter]);

    useEffect(() => {
        if (data && data?.pages.length > 0 && isInfiniteMode) {
            const lastPage = data?.pages[data?.pages.length - 1];
            const isActuallyLastPage =
                !lastPage?.data || lastPage.data.length < pageSize;

            if (isActuallyLastPage || !hasNextPage) {
                setIsLastPage(true);
            }
        }
    }, [data, hasNextPage, pageSize, isInfiniteMode]);

    const handleObserver = useCallback(
        (entries: IntersectionObserverEntry[]) => {
            const firstEntry = entries[0];

            if (
                firstEntry.isIntersecting &&
                isInfiniteMode &&
                !isLastPage &&
                hasNextPage &&
                !isFetchingNextPage
            ) {
                fetchNextPage();
            }
        },
        [
            hasNextPage,
            isFetchingNextPage,
            fetchNextPage,
            isInfiniteMode,
            isLastPage,
        ],
    );

    useEffect(() => {
        if (!isInfiniteMode || isLastPage) return;

        if (observerRef.current) {
            observerRef.current.disconnect();
        }

        const currentLoader = loaderRef.current;
        if (!currentLoader) return;

        observerRef.current = new IntersectionObserver(handleObserver, {
            root: null,
            rootMargin: "400px",
            threshold: 0,
        });

        observerRef.current.observe(currentLoader);

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [handleObserver, isInfiniteMode, isLastPage]);

    const displayTitle = categoryFilter
        ? categoryFilter
              .split("-")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ")
        : "ALL PRODUCTS";

    if (isLoading && !initialProductsData) {
        return (
            <main className="bg-[#F8F8F8] min-h-screen flex-grow">
                <div className="container mx-auto px-4 pt-16 pb-4">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="h-9 w-48 bg-gray-200 rounded" />
                        <div className="h-9 w-44 bg-gray-200 rounded-[9px]" />
                    </div>
                </div>
                <div className="container mx-auto px-4 py-6">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[...Array(12)].map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-2xl overflow-hidden shadow-sm">
                                <div className="aspect-square bg-gray-200 animate-pulse" />
                                <div className="p-3 space-y-2">
                                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                                    <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
                                    <div className="h-8 bg-gray-200 rounded-xl animate-pulse w-full mt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    if (error && !initialProductsData) {
        return (
            <section className="bg-[#F8F8F8] min-h-screen flex-grow flex flex-col items-center justify-center">
                <p className="text-red-500 text-xl">Error loading products</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 transition-colors">
                    Try Again
                </button>
            </section>
        );
    }

    return (
        <main className="bg-[#F8F8F8] min-h-screen flex-grow">
            <div className="container mx-auto px-4 pt-16 pb-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h2 className="text-[24px] font-bold text-center sm:text-left uppercase">
                        {displayTitle}
                    </h2>

                    <div className="relative">
                        <select
                            value={selectedSort}
                            onChange={handleSortChange}
                            className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent cursor-pointer">
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                            <svg
                                className="w-4 h-4 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* 1. Show skeleton grid when changing sorts / loading page 1 of new parameters */}
                {isLoading && selectedSort !== (initialSort || "latest") ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(8)].map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm animate-pulse flex flex-col h-full">
                                <div className="aspect-square bg-gray-200" />
                                <div className="p-3 flex flex-col items-center text-center flex-grow space-y-2">
                                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                                    <div className="h-4 bg-gray-200 rounded w-1/2 mt-auto" />
                                </div>
                                <div className="p-4 pt-0">
                                    <div className="h-[38px] bg-gray-200 rounded-[9px] w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <>
                        {/* 2. Show the active product list */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product as any}
                                />
                            ))}
                        </div>

                        {/* 3. Infinite scroll triggers and loaders */}
                        {isInfiniteMode && !isLastPage && (
                            <div ref={loaderRef} className="mt-8">
                                {isFetchingNextPage && (
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
                                        {[...Array(4)].map((_, i) => (
                                            <div
                                                key={i}
                                                className="bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm flex flex-col h-full">
                                                <div className="aspect-square bg-gray-200" />
                                                <div className="p-3 flex flex-col items-center text-center flex-grow space-y-2">
                                                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                                                    <div className="h-4 bg-gray-200 rounded w-1/2 mt-auto" />
                                                </div>
                                                <div className="p-4 pt-0">
                                                    <div className="h-[38px] bg-gray-200 rounded-[9px] w-full" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {isInfiniteMode &&
                            isLastPage &&
                            filteredProducts.length > 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">
                                        You've reached the end
                                    </p>
                                </div>
                            )}

                        {!isInfiniteMode &&
                            filteredProducts.length === limit && (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">
                                        Showing {filteredProducts.length}{" "}
                                        products
                                    </p>
                                </div>
                            )}
                    </>
                ) : (
                    /* 4. No products found state */
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-lg">
                            No products found
                        </p>
                        {categoryFilter && (
                            <p className="text-gray-400 text-sm mt-2">
                                Try adjusting your category filter
                            </p>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
