// Checkout page skeleton loader — shown by Next.js during navigation
export default function CheckoutLoading() {
    return (
        <main className="min-h-screen bg-[#F8F8F8]">
            <div className="container mx-auto px-4 py-8 max-w-2xl">
                {/* Header */}
                <div className="h-8 bg-gray-200 rounded w-40 mx-auto animate-pulse mb-8" />

                {/* Form skeleton */}
                <div className="bg-white rounded-xl p-6 shadow-sm space-y-4 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    <div className="h-11 bg-gray-100 rounded-lg w-full" />
                    <div className="h-11 bg-gray-100 rounded-lg w-full" />
                    <div className="h-11 bg-gray-100 rounded-lg w-full" />
                </div>

                {/* Shipping methods skeleton */}
                <div className="bg-white rounded-xl p-6 shadow-sm mt-4 space-y-3 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="h-14 bg-gray-100 rounded-lg w-full" />
                    ))}
                </div>

                {/* Payment methods skeleton */}
                <div className="bg-white rounded-xl p-6 shadow-sm mt-4 space-y-3 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="h-14 bg-gray-100 rounded-lg w-full" />
                    ))}
                </div>

                {/* Cart summary skeleton */}
                <div className="bg-white rounded-xl p-6 shadow-sm mt-4 space-y-3 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-1/4" />
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex gap-3">
                            <div className="w-14 h-14 bg-gray-200 rounded-lg flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-200 rounded w-2/3" />
                                <div className="h-4 bg-gray-200 rounded w-1/3" />
                            </div>
                        </div>
                    ))}
                    <div className="h-px bg-gray-100 w-full" />
                    <div className="flex justify-between">
                        <div className="h-5 bg-gray-200 rounded w-1/4" />
                        <div className="h-5 bg-gray-200 rounded w-1/4" />
                    </div>
                </div>

                {/* Submit button skeleton */}
                <div className="h-12 bg-gray-300 rounded-[9px] w-full mt-6 animate-pulse" />
            </div>
        </main>
    );
}
