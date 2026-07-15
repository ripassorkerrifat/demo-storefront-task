"use client";

import React from "react";

interface ProductInfoProps {
    productName: string;
    isSelectionPurchasable: boolean;
    currencySymbol: string;
    displayPrice: number;
    originalPrice: number | null;
    shortDescription?: string | null;
}

export const ProductInfo = ({
    productName,
    isSelectionPurchasable,
    currencySymbol,
    displayPrice,
    originalPrice,
    shortDescription,
}: ProductInfoProps) => {
    return (
        <div className="flex flex-col gap-5 w-full">
            <h1 className="w-full text-[24px] md:text-[28px] lg:text-[28px] font-[600] text-black leading-snug">
                {productName}
            </h1>

            <div className="w-full">
                {!isSelectionPurchasable ? (
                    <span className="text-xl font-bold text-gray-500">
                        Out of Stock
                    </span>
                ) : displayPrice === 0 ? (
                    <span className="text-xl font-bold text-green-600">
                        Free
                    </span>
                ) : (
                    <div className="flex w-full items-baseline gap-3 flex-wrap">
                        <span className="text-[18px] font-bold text-[#000000]">
                            {currencySymbol}
                            {displayPrice.toLocaleString()}
                        </span>
                        {originalPrice != null && (
                            <span className="text-[18px] text-gray-400 line-through">
                                {currencySymbol}
                                {originalPrice.toLocaleString()}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {shortDescription && (
                <div
                    className="w-full text-sm text-gray-600 leading-relaxed"
                    dangerouslySetInnerHTML={{
                        __html: shortDescription,
                    }}
                />
            )}
        </div>
    );
};
