// Products list page skeleton loader — shown by Next.js during navigation
export default function ProductsLoading() {
    return (
        <main className="bg-[#F8F8F8] min-h-screen flex-grow">
            <div className="container mx-auto px-4 pt-16 pb-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
                    <div className="h-9 w-44 bg-gray-200 rounded-lg animate-pulse" />
                </div>
            </div>
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(12)].map((_, i) => (
                        <div
                            key={i}
                            className="bg-white rounded-[10px] overflow-hidden border border-[#0000001A] shadow-sm animate-pulse flex flex-col">
                            <div className="aspect-square bg-gray-200" />
                            <div className="p-3 space-y-2 flex flex-col items-center text-center">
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
        </main>
    );
}
