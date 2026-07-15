"use client";

import React from "react";
import {Minus, Plus, ShoppingBag} from "lucide-react";
import {Button} from "@/components/ui/button";
import {FaWhatsapp} from "react-icons/fa6";

interface ProductActionsProps {
    isSelectionPurchasable: boolean;
    quantity: number;
    setQuantity: (qty: number) => void;
    sideButtonType: "cart" | "buy" | "whatsapp" | "call" | null;
    cartButtonBgColor?: string;
    cartButtonTextColor?: string;
    cartButtonLabel: string;
    buyNowButtonBgColor?: string;
    buyNowButtonTextColor?: string;
    buyNowButtonLabel: string;
    whatsappButtonLabel: string;
    callButtonBgColor?: string;
    callButtonTextColor?: string;
    callButtonLabel: string;
    handleAddToCart: () => void;
    handleBuyNow: () => void;
    handleWhatsAppOrder: () => void;
    handleCallNow: () => void;
}

export const ProductActions = ({
    isSelectionPurchasable,
    quantity,
    setQuantity,
    sideButtonType,
    cartButtonBgColor,
    cartButtonTextColor,
    cartButtonLabel,
    buyNowButtonBgColor,
    buyNowButtonTextColor,
    buyNowButtonLabel,
    whatsappButtonLabel,
    callButtonBgColor,
    callButtonTextColor,
    callButtonLabel,
    handleAddToCart,
    handleBuyNow,
    handleWhatsAppOrder,
    handleCallNow,
}: ProductActionsProps) => {
    return (
        <div className="space-y-4 pt-2 w-full">
            <div className="flex gap-3 flex-wrap sm:flex-nowrap">
                {isSelectionPurchasable && (
                    <div className="inline-flex items-center border border-gray-200 rounded-[12px] h-[50px] px-5 gap-2">
                        <button
                            onClick={() =>
                                setQuantity(Math.max(1, quantity - 1))
                            }
                            type="button">
                            <Minus className="w-4 h-4" />
                        </button>

                        <span className="w-10 text-center text-sm font-bold">
                            {quantity}
                        </span>

                        <button
                            onClick={() => setQuantity(quantity + 1)}
                            type="button">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {sideButtonType === "cart" && (
                    <Button
                        onClick={handleAddToCart}
                        className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px]"
                        style={{
                            backgroundColor: cartButtonBgColor,
                            color: cartButtonTextColor,
                        }}>
                        <ShoppingBag className="w-4 h-4 mr-1" />
                        {cartButtonLabel}
                    </Button>
                )}

                {sideButtonType === "buy" && (
                    <Button
                        onClick={handleBuyNow}
                        className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px] animate-pulse-scale"
                        style={{
                            backgroundColor: buyNowButtonBgColor,
                            color: buyNowButtonTextColor,
                        }}>
                        <ShoppingBag className="w-4 h-4 mr-1" />
                        {buyNowButtonLabel}
                    </Button>
                )}

                {sideButtonType === "whatsapp" && (
                    <Button
                        onClick={handleWhatsAppOrder}
                        className="flex-1 h-[50px] min-w-[220px] text-sm rounded-[12px] w-full !bg-[#19E561] hover:!bg-[#19E561] !text-[#010101] hover:!text-[#010101] font-[600]">
                        <FaWhatsapp className="w-8 h-8 mr-1" />
                        {whatsappButtonLabel}
                    </Button>
                )}

                {sideButtonType === "call" && (
                    <Button
                        onClick={handleCallNow}
                        className="flex-1 h-[50px] min-w-[220px] text-sm font-semibold rounded-[12px]"
                        style={{
                            backgroundColor: callButtonBgColor,
                            color: callButtonTextColor,
                        }}>
                        {callButtonLabel}
                    </Button>
                )}
            </div>
        </div>
    );
};
