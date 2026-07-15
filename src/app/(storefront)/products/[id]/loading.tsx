// Product Detail Page (PDP) skeleton loader — shown by Next.js during navigation
export default function ProductDetailLoading() {
    return (
        <main className="bg-[#F8F8F8] min-h-screen">
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Image Gallery Skeleton */}
                    <div className="space-y-3">
                        <div className="aspect-square bg-gray-200 rounded-xl animate-pulse" />
                        <div className="grid grid-cols-4 gap-2">
                            {[...Array(4)].map((_, i) => (
                                <div
                                    key={i}
                                    className="aspect-square bg-gray-200 rounded-lg animate-pulse"
                                />
                            ))}
                        </div>
                    </div>

                    {/* Product Info Skeleton */}
                    <div className="space-y-4">
                        <div className="h-8 bg-gray-200 rounded w-3/4 animate-pulse" />
                        <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse" />
                        <div className="h-px bg-gray-200 w-full" />
                        <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-full animate-pulse" />
                            <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse" />
                            <div className="h-4 bg-gray-200 rounded w-4/6 animate-pulse" />
                        </div>
                        <div className="h-12 bg-gray-200 rounded-[9px] w-full animate-pulse mt-4" />
                        <div className="h-12 bg-gray-100 rounded-[9px] w-full animate-pulse" />
                    </div>
                </div>

                {/* Related Products Skeleton */}
                <div className="mt-16">
                    <div className="h-7 bg-gray-200 rounded w-48 mx-auto animate-pulse mb-6" />
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm animate-pulse flex flex-col">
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
            </div>
        </main>
    );
}
