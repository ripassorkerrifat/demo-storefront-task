
import React from "react";


export default function CMSPageLoading() {
    return (
        <div className="w-full min-h-screen bg-white">
            {/* Header Placeholder (Matches 70px height navbar) */}
            <div className="h-[70px] border-b border-gray-100 bg-white w-full flex items-center px-4 md:px-8">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="h-10 bg-gray-100 rounded w-32 animate-pulse" />
                    <div className="hidden md:flex gap-4">
                        <div className="h-4 bg-gray-100 rounded w-16 animate-pulse" />
                        <div className="h-4 bg-gray-100 rounded w-16 animate-pulse" />
                        <div className="h-4 bg-gray-100 rounded w-16 animate-pulse" />
                    </div>
                    <div className="h-8 bg-gray-100 rounded w-8 animate-pulse" />
                </div>
            </div>

            {/* Page Content Skeleton */}
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto space-y-8">
                    {/* Page Title Placeholder */}
                    <div className="h-10 bg-gray-100 rounded w-1/3 animate-pulse mb-8" />
                    
                    {/* Paragraph Skeleton Paragraphs */}
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="space-y-4 animate-pulse pt-4">
                            <div className="h-4 bg-gray-100 rounded w-full" />
                            <div className="h-4 bg-gray-100 rounded w-11/12" />
                            <div className="h-4 bg-gray-100 rounded w-10/12" />
                            <div className="h-4 bg-gray-100 rounded w-full" />
                            <div className="h-4 bg-gray-100 rounded w-4/5" />
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
