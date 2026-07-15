"use client";

import React from "react";
import {cn} from "@/lib/utils";

interface VariationSelectorProps {
    variations: Record<string, {id: string; options: string[]}>;
    selectedVariations: Record<string, string>;
    handleVariationSelect: (variationName: string, value: string) => void;
    isVariationOptionInStock: (variationName: string, option: string) => boolean;
    currentSku: any;
    isCurrentSelectionInStock: boolean;
}

export const VariationSelector = ({
    variations,
    selectedVariations,
    handleVariationSelect,
    isVariationOptionInStock,
    currentSku,
    isCurrentSelectionInStock,
}: VariationSelectorProps) => {
    if (Object.keys(variations).length === 0) return null;

    return (
        <div className="space-y-5 pt-2 w-full">
            {Object.entries(variations).map(([variationName, variationData]) => (
                <div key={variationName} className="space-y-2">
                    <p className="text-[14px] font-semibold">{variationName}</p>

                    <div className="flex flex-wrap gap-2">
                        {variationData.options.map((option) => {
                            const optionInStock = isVariationOptionInStock(
                                variationName,
                                option,
                            );
                            const isSelected =
                                selectedVariations[variationName] === option;

                            return (
                                <button
                                    key={option}
                                    onClick={() =>
                                        handleVariationSelect(
                                            variationName,
                                            option,
                                        )
                                    }
                                    disabled={!optionInStock}
                                    className={cn(
                                        "px-4 h-9 rounded-[12px] text-[13px] font-[500] border transition bg-white",
                                        isSelected
                                            ? "border-gray-800 text-gray-900"
                                            : optionInStock
                                              ? "border-transparent bg-[#F5F5F5] text-gray-700 hover:border-gray-300"
                                              : "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed",
                                    )}>
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {currentSku &&
                        !isCurrentSelectionInStock &&
                        selectedVariations[variationName] && (
                            <p className="text-xs text-red-500">
                                Selected option is out of stock.
                            </p>
                        )}
                </div>
            ))}
        </div>
    );
};
