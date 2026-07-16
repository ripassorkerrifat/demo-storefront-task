"use client";

import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {useMemo, useEffect, useRef, useCallback, useState} from "react";
import {useInfiniteCategories} from "@/hooks/useCategories";
import {ProductCard} from "@/components/products/ProductCard";

import {Product, ProductCategory} from "@/types/product";

interface CategoryApiResponse {
    category?: ProductCategory | null;
    data?: Product[];
    meta?: any;
}

interface CategoryPageClientProps {
    initialCategoryData: CategoryApiResponse | null;
    categorySlug: string;
}

export default function CategoryPageClient({
    initialCategoryData,
    categorySlug,
}: CategoryPageClientProps) {
    const {data: storefront} = useStoreFrontContext();
    const loaderRef = useRef<HTMLDivElement | null>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const [isLastPage, setIsLastPage] = useState(false);

    const isInfiniteMode = true;
    const pageSize = 12;

    const {
        data,
        isLoading,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteCategories(
        {
            slug: categorySlug,
            search: "",
            per_page: pageSize,
            sort_by: "latest",
        },
        {
            enabled: !!categorySlug,
            initialData: initialCategoryData
                ? {
                      pages: [initialCategoryData],
                      pageParams: [1],
                  }
                : undefined,
        },
    );

    const category = data?.pages?.[0]?.category;

    const allProducts = useMemo(() => {
        if (!data) return [];
        const products = data.pages.flatMap((page) => page?.data ?? []);
        const unique: any[] = [];
        const seen = new Set();

        for (const p of products) {
            if (!seen.has(p?.id)) {
                seen.add(p?.id);
                unique.push(p);
            }
        }

        return unique;
    }, [data]);

    useEffect(() => {
        if (data && data?.pages.length > 0 && isInfiniteMode) {
            const lastPage = data.pages[data.pages.length - 1];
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

    useEffect(() => {
        if (storefront?.settings?.title && category?.name) {
            document.title = `${category.name} - ${storefront.settings.title}`;
        }
    }, [storefront, category]);

    return (
        <main className="min-h-screen flex-grow">
            {isLoading && !initialCategoryData && (
                <div className="container mx-auto px-4 py-12">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="rounded-lg p-4">
                                <div className="aspect-square bg-gray-200 animate-pulse rounded mb-3"></div>
                                <div className="h-4 bg-gray-200 animate-pulse rounded mb-2"></div>
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2"></div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {error && !initialCategoryData && (
                <div className="container mx-auto px-4 py-12 text-center">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">
                        Error Loading Category
                    </h1>
                    <p className="text-gray-600">
                        Unable to load category data.
                    </p>
                </div>
            )}

            {!isLoading && !error && !category && !initialCategoryData && (
                <div className="container mx-auto px-4 py-12 text-center">
                    <h1 className="text-2xl font-bold text-gray-800 mb-4">
                        Category Not Found
                    </h1>
                    <p className="text-gray-600">
                        This category does not exist.
                    </p>
                </div>
            )}

            {(category || initialCategoryData) && (
                <div className="container mx-auto px-4 py-12">
                    <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">
                        {category?.name || initialCategoryData?.category?.name}
                    </h1>

                    {(category?.description ||
                        initialCategoryData?.category?.description) && (
                        <p className="text-gray-600 text-[15px] mb-8">
                            {category?.description ||
                                initialCategoryData?.category?.description}
                        </p>
                    )}

                    {allProducts.length > 0 ? (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                                {allProducts.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>

                            {isInfiniteMode && !isLastPage && (
                                <div
                                    ref={loaderRef}
                                    className="mt-10 flex justify-center items-center py-8">
                                    {isFetchingNextPage && (
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
                                    )}
                                </div>
                            )}

                            {isInfiniteMode &&
                                isLastPage &&
                                allProducts.length > 0 && (
                                    <div className="text-center py-8">
                                        <p className="text-gray-400 text-sm">
                                            You've reached the end
                                        </p>
                                    </div>
                                )}
                        </>
                    ) : (
                        <div className="text-center py-12 bg-gray-50 rounded-lg">
                            <p className="text-gray-500">
                                No products found in this category.
                            </p>
                        </div>
                    )}
                </div>
            )}
        </main>
    );
}
