"use client";

import React, {useState, FC} from "react";
import {useRouter} from "next/navigation";
import {Loader2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {ProductCard} from "@/components/products/ProductCard";
import {useGetProducts} from "@/hooks/useProducts";
import {Product} from "@/components/SearchBar";

interface SearchResultsClientProps {
    initialSearchData: any;
    query: string;
    initialPage: number;
}

export const SearchResultsClient: FC<SearchResultsClientProps> = ({
    initialSearchData,
    query,
    initialPage,
}) => {
    const router = useRouter();
    const [page, setPage] = useState<number>(initialPage);

    React.useEffect(() => {
        setPage(initialPage);
    }, [initialPage, query]);

    const {data, isLoading, error} = useGetProducts(page, 12, query, "", {
        initialData: page === initialPage ? initialSearchData : undefined,
    });

    const products: Product[] = data?.data || [];
    const meta = data?.meta;
    const totalPages: number = meta?.last_page || 1;

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        if (typeof window !== "undefined") {
            window.scrollTo({top: 0, behavior: "smooth"});
        }
    };

    if (!query) {
        return (
            <main className="flex-grow container mx-auto px-4 py-12 text-center">
                <h1 className="text-2xl font-bold mb-4">No Search Query</h1>
                <p className="text-gray-600">Please enter a search term</p>
            </main>
        );
    }

    return (
        <main className="flex-grow container mx-auto px-4 py-10">
            <div className="mb-6">
                <h1 className="text-xl md:text-2xl font-bold">
                    Search Results for "{query}"
                </h1>
            </div>

            {isLoading && !initialSearchData && (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin" />
                </div>
            )}

            {error && !initialSearchData && (
                <div className="text-center py-20">
                    <p className="text-red-500 mb-4">Error loading products</p>
                    <Button onClick={() => window.location.reload()}>
                        Try Again
                    </Button>
                </div>
            )}

            {(products.length > 0 || initialSearchData) && (
                <>
                    {products.length > 0 ? (
                        <>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product as any}
                                    />
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <div className="flex justify-center gap-2 mt-10 flex-wrap">
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            handlePageChange(page - 1)
                                        }
                                        disabled={page === 1}>
                                        Previous
                                    </Button>

                                    {Array.from(
                                        {length: Math.min(5, totalPages)},
                                        (_, i) => {
                                            let pageNum: number;

                                            if (totalPages <= 5)
                                                pageNum = i + 1;
                                            else if (page <= 3) pageNum = i + 1;
                                            else if (page >= totalPages - 2)
                                                pageNum = totalPages - 4 + i;
                                            else pageNum = page - 2 + i;

                                            return (
                                                <Button
                                                    key={pageNum}
                                                    variant={
                                                        page === pageNum
                                                            ? "default"
                                                            : "outline"
                                                    }
                                                    onClick={() =>
                                                        handlePageChange(
                                                            pageNum,
                                                        )
                                                    }>
                                                    {pageNum}
                                                </Button>
                                            );
                                        },
                                    )}

                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            handlePageChange(page + 1)
                                        }
                                        disabled={page === totalPages}>
                                        Next
                                    </Button>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-20">
                            <p className="text-gray-600 mb-4">
                                No products found matching "{query}"
                            </p>
                            <Button onClick={() => router.push("/")}>
                                Continue Shopping
                            </Button>
                        </div>
                    )}
                </>
            )}
        </main>
    );
};

export default SearchResultsClient;
