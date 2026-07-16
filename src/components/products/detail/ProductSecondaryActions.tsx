"use client";

import React, {FC} from "react";
import {FaWhatsapp} from "react-icons/fa6";

interface ProductSecondaryActionsProps {
    sideButtonType: string | null;
    isSelectionPurchasable: boolean;
    buyNowButtonEnabled: boolean;
    buyNowButtonBgColor?: string;
    buyNowButtonTextColor?: string;
    buyNowButtonLabel: string;
    isWhatsappEnabled: boolean;
    whatsappButtonLabel: string;
    isCallEnabled: boolean;
    callButtonBgColor?: string;
    callButtonTextColor?: string;
    callButtonLabel: string;
    currentSku: any;
    handleBuyNow: () => void;
    handleWhatsAppOrder: () => void;
    handleCallNow: () => void;
}

export const ProductSecondaryActions: FC<ProductSecondaryActionsProps> = ({
    sideButtonType,
    isSelectionPurchasable,
    buyNowButtonEnabled,
    buyNowButtonBgColor,
    buyNowButtonTextColor,
    buyNowButtonLabel,
    isWhatsappEnabled,
    whatsappButtonLabel,
    isCallEnabled,
    callButtonBgColor,
    callButtonTextColor,
    callButtonLabel,
    currentSku,
    handleBuyNow,
    handleWhatsAppOrder,
    handleCallNow,
}) => {
    return (
        <>
            {/* Secondary Buttons (For items not set as primary button type) */}
            <div className="space-y-4 pt-1 w-full">
                {sideButtonType !== "buy" &&
                    isSelectionPurchasable &&
                    buyNowButtonEnabled && (
                        <button
                            onClick={handleBuyNow}
                            type="button"
                            className="w-full h-[50px] rounded-[12px] font-[600] animate-pulse-scale flex items-center justify-center text-sm"
                            style={{
                                backgroundColor: buyNowButtonBgColor || "#000000",
                                color: buyNowButtonTextColor || "#ffffff",
                            }}>
                            {buyNowButtonLabel}
                        </button>
                    )}

                {sideButtonType !== "whatsapp" && isWhatsappEnabled && (
                    <button
                        onClick={handleWhatsAppOrder}
                        type="button"
                        className="w-full h-[50px] rounded-[12px] bg-[#19E561] hover:bg-[#19E561] text-[#010101] hover:text-[#010101] font-[600] flex items-center justify-center text-sm gap-2">
                        <FaWhatsapp className="w-6 h-6" />
                        {whatsappButtonLabel}
                    </button>
                )}

                {sideButtonType !== "call" && isCallEnabled && (
                    <button
                        onClick={handleCallNow}
                        type="button"
                        className="w-full h-[50px] rounded-[12px] flex items-center justify-center text-sm font-semibold border"
                        style={{
                            backgroundColor: callButtonBgColor || "#ffffff",
                            color: callButtonTextColor || "#000000",
                            borderColor: callButtonBgColor ? "transparent" : "#e5e7eb",
                        }}>
                        {callButtonLabel}
                    </button>
                )}
            </div>

            {/* Sku identifier */}
            {currentSku && (
                <div className="pt-3 border-t border-gray-100 w-full">
                    <p className="text-xs text-gray-500">SKU: {currentSku.sku}</p>
                </div>
            )}
        </>
    );
};
