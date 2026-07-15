"use client";

import React from "react";
import Image from "next/image";
import { ShoppingBag, X, Minus, Plus, Trash2 } from "lucide-react";
import { IoBagOutline } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface CartItem {
    id: string;
    skuId?: string | null;
    name: string;
    image?: string;
    price: number;
    quantity: number;
    variations?: Record<string, string>;
}

interface CartDrawerProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    cart: CartItem[];
    cartCount: number;
    hasMounted: boolean;
    finalTotal: number;
    currencySymbol: string;
    primaryColor?: string;
    backgroundColor?: string;
    onRemove: (id: string, skuId?: string) => void;
    onUpdateQuantity: (id: string, delta: number, skuId?: string) => void;
}

export function CartDrawer({
    isOpen,
    onOpenChange,
    cart,
    cartCount,
    hasMounted,
    finalTotal,
    currencySymbol,
    primaryColor,
    backgroundColor,
    onRemove,
    onUpdateQuantity,
}: CartDrawerProps) {
    const CartTrigger = () => (
        <Button
            variant="default"
            size="icon"
            onClick={() => onOpenChange(true)}
            className="relative text-black group"
            style={{
                color: primaryColor,
                backgroundColor: backgroundColor || "#ffffff",
            }}
        >
            <IoBagOutline className="w-5 h-5" />
            {hasMounted && cartCount > 0 && (
                <span
                    style={{
                        color: "#ffffff",
                        backgroundColor: primaryColor || "#FF4D00",
                    }}
                    className="absolute top-1 right-1 text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold border-2 border-white"
                >
                    {cartCount > 99 ? "99+" : cartCount}
                </span>
            )}
        </Button>
    );

    return (
        <Sheet modal={false} open={isOpen} onOpenChange={onOpenChange}>
            <SheetTrigger asChild>
                <CartTrigger />
            </SheetTrigger>
            <SheetContent
                className="w-[85%] sm:w-full p-0 flex flex-col gap-0 border-none shadow-2xl"
                style={{ backgroundColor: backgroundColor || "#ffffff" }}
            >
                {/* Header */}
                <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b">
                    <SheetTitle className="text-2xl font-bold">Cart</SheetTitle>
                    <Button
                        variant="default"
                        type="button"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                        className="h-8 w-8 rounded-full"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                {/* Cart Items */}
                <div className="flex-grow overflow-y-auto px-6 divide-y">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 py-20">
                            <ShoppingBag className="w-16 h-16 opacity-20" />
                            <p className="text-sm font-medium">Your bag is empty</p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div
                                key={`${item?.id}-${item.skuId || ""}`}
                                className="py-6 flex gap-4 relative group"
                            >
                                {/* Item Image */}
                                <div className="w-20 h-20 bg-gray-50 flex-shrink-0 border rounded-lg overflow-hidden relative">
                                    {item.image ? (
                                        <Image
                                            src={item?.image}
                                            alt={item?.name}
                                            fill
                                            className="object-cover"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).style.display = "none";
                                            }}
                                        />
                                    ) : (
                                        <div className="flex items-center justify-center h-full bg-gray-100">
                                            <span className="text-gray-400 text-xs">No Image</span>
                                        </div>
                                    )}
                                </div>

                                {/* Item Info */}
                                <div className="flex-grow space-y-1">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-[14px] leading-tight pr-8">
                                                {item?.name}
                                            </h3>
                                            {item.variations &&
                                                Object.keys(item.variations).length > 0 && (
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        {Object.entries(item.variations).map(([key, value]) => (
                                                            <span key={key}>
                                                                {key}: {value}{" "}
                                                            </span>
                                                        ))}
                                                    </p>
                                                )}
                                        </div>
                                        <button
                                            style={{ color: primaryColor }}
                                            onClick={() => onRemove(item.id, item.skuId ?? undefined)}
                                            className="text-gray-300 hover:text-red-500 transition-colors"
                                            aria-label="Remove item"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm">
                                            {currencySymbol}
                                            {item.price.toLocaleString()}
                                        </span>
                                    </div>

                                    {/* Quantity Controls */}
                                    <div className="pt-2">
                                        <div className="inline-flex items-center border border-gray-200 rounded-sm overflow-hidden">
                                            <button
                                                onClick={() => onUpdateQuantity(item.id, -1, item.skuId ?? undefined)}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50"
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="w-8 text-center text-xs font-bold">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => onUpdateQuantity(item.id, 1, item.skuId ?? undefined)}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50"
                                                aria-label="Increase quantity"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer Total */}
                {cart.length > 0 && (
                    <div className="p-6 space-y-6 border-t">
                        <div className="flex justify-between items-center pt-1">
                            <span className="text-lg font-bold">Total</span>
                            <span className="text-lg font-bold">
                                {currencySymbol}
                                {finalTotal.toLocaleString()}
                            </span>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
}
