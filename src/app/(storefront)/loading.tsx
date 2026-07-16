
import React from "react";


export default function StorefrontLoading() {
    return (
        <div className="w-full min-h-screen bg-white">
            {/* HERO BANNER SKELETON */}
            <div className="container mx-auto px-4 pt-4 md:pt-6">
                <div className="w-full h-[220px] sm:h-[320px] md:h-[460px] bg-gray-100 rounded-[16px] md:rounded-[24px] animate-pulse flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full border-4 border-gray-200 border-t-blue-500 animate-spin" />
                </div>
            </div>

            {/* CATEGORIES ROUND SKELETON */}
            <div className="container mx-auto px-4 py-8 md:py-12">
                <div className="flex items-center justify-center gap-4 md:gap-8 overflow-x-auto pb-2 scrollbar-none">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="flex flex-col items-center gap-2 flex-shrink-0 animate-pulse">
                            <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-100 rounded-full" />
                            <div className="h-3 bg-gray-100 rounded w-12" />
                        </div>
                    ))}
                </div>
            </div>

            {/* PRODUCT GRID SKELETON */}
            <div className="container mx-auto px-4 pb-16">
                <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
                    {/* Section Header */}
                    <div className="flex justify-between items-center animate-pulse">
                        <div className="h-7 bg-gray-100 rounded w-40 md:w-56" />
                        <div className="h-4 bg-gray-100 rounded w-20" />
                    </div>

                    {/* Product Cards Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-[12px] overflow-hidden border border-gray-100 shadow-sm flex flex-col animate-pulse"
                            >
                                {/* Image Placeholder */}
                                <div className="aspect-square bg-gray-100 w-full" />
                                
                                {/* Content Placeholders */}
                                <div className="p-3 md:p-4 space-y-3 flex-grow flex flex-col justify-between">
                                    <div className="space-y-2">
                                        <div className="h-4 bg-gray-100 rounded w-5/6" />
                                        <div className="h-3 bg-gray-100 rounded w-2/3" />
                                    </div>
                                    <div className="pt-2 flex justify-between items-center">
                                        <div className="h-5 bg-gray-100 rounded w-16" />
                                        <div className="h-4 bg-gray-100 rounded w-10" />
                                    </div>
                                </div>

                                {/* Button Placeholder */}
                                <div className="p-3 md:p-4 pt-0">
                                    <div className="h-10 bg-gray-100 rounded-[10px] w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
