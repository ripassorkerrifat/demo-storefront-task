"use client";

import React from "react";
import {cn} from "@/lib/utils";
import {ZoomableImage} from "./ZoomableImage";

interface ProductGalleryProps {
    productName: string;
    productImages: string[];
    activeImage: number;
    setActiveImage: (idx: number) => void;
}

export const ProductGallery = ({
    productName,
    productImages,
    activeImage,
    setActiveImage,
}: ProductGalleryProps) => {
    return (
        <div className="flex w-full max-w-[489px] flex-col gap-6 lg:sticky lg:top-28 lg:flex-shrink-0">
            <div className="w-full max-h-[756px] bg-gray-50 rounded-2xl lg:rounded-3xl overflow-hidden border border-gray-100 shadow-sm lg:shadow-md">
                {productImages[activeImage] ? (
                    <ZoomableImage
                        src={productImages[activeImage]}
                        alt={productName}
                    />
                ) : (
                    <div className="flex items-center justify-center min-h-[450px] bg-gray-200">
                        <span className="text-gray-400 text-[16px]">
                            No Image
                        </span>
                    </div>
                )}
            </div>

            {productImages.length > 0 && (
                <div className="w-full overflow-hidden">
                    <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                        {productImages.map((img, idx) => (
                            <div
                                key={idx}
                                onClick={() => setActiveImage(idx)}
                                className={cn(
                                    "w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer shadow-sm",
                                    activeImage === idx
                                        ? "border-[#FF4D00]"
                                        : "border-transparent bg-gray-100",
                                )}>
                                <img
                                    src={img}
                                    alt={`Thumbnail ${idx}`}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
