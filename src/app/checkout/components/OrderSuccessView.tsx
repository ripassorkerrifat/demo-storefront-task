"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderInfo {
    id: string;
    invoiceNo: string;
    formData: {
        fullName: string;
        mobile: string;
        address: string;
    };
}

interface StorefrontBranding {
    logo?: string;
    title?: string;
    primaryColor?: string;
}

interface OrderSuccessViewProps {
    order: OrderInfo;
    branding: StorefrontBranding;
}

export function OrderSuccessView({ order, branding }: OrderSuccessViewProps) {
    return (
        <div className="min-h-screen bg-white">
            <header className="fixed top-0 left-0 right-0 z-50">
                <nav className="bg-white border-b border-border h-20 flex items-center">
                    <div className="container mx-auto px-4 flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
                            {branding.logo ? (
                                <div className="h-10 w-[140px] flex items-center">
                                    <Image
                                        src={branding.logo}
                                        alt={branding.title || "Logo"}
                                        priority
                                        width={140}
                                        height={40}
                                        className="h-10 w-auto max-w-[140px] object-contain"
                                    />
                                </div>
                            ) : (
                                <span
                                    className="text-xl font-bold"
                                    style={{ color: branding.primaryColor || "#000000" }}
                                >
                                    {branding.title || "Store"}
                                </span>
                            )}
                        </Link>
                    </div>
                </nav>
            </header>

            <main className="container mx-auto px-4 py-16 flex flex-col items-center mt-20">
                {/* Success Icon */}
                <div className="mb-10 text-center">
                    <div className="w-16 h-16 bg-[#F0FDF4] rounded-full flex items-center justify-center mx-auto mb-6">
                        <div className="relative">
                            <ShoppingBag className="w-8 h-8 text-[#16A34A]" />
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] absolute -bottom-1 -right-1 fill-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-black mb-4">
                        Your order is confirmed
                    </h1>
                    <div className="text-[13px] text-gray-400 max-w-md mx-auto leading-relaxed">
                        Standard orders are typically processed within 5 business days.
                        <br />
                        Expedited orders are processed within 1 business day.
                    </div>
                </div>

                {/* Order Details Card */}
                <div className="w-full max-w-2xl border border-gray-100 rounded-xl overflow-hidden shadow-sm bg-white">
                    <div className="p-6 border-b border-gray-100">
                        <h2 className="font-bold text-[16px]">Delivery To:</h2>
                    </div>
                    <div className="divide-y divide-gray-100">
                        <div className="grid grid-cols-3 p-5">
                            <span className="text-[14px] text-gray-500">Full Name</span>
                            <span className="col-span-2 text-[14px] font-bold text-right sm:text-left">
                                {order.formData.fullName}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 p-5">
                            <span className="text-[14px] text-gray-500">Mobile Number</span>
                            <span className="col-span-2 text-[14px] font-bold text-right sm:text-left">
                                {order.formData.mobile}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 p-5">
                            <span className="text-[14px] text-gray-500">Full Address</span>
                            <span className="col-span-2 text-[14px] font-bold text-right sm:text-left leading-relaxed">
                                {order.formData.address}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 p-5">
                            <span className="text-[14px] text-gray-500">Invoice Number</span>
                            <span className="col-span-2 text-[14px] font-bold text-right sm:text-left">
                                {order.invoiceNo}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Continue Shopping */}
                <div className="mt-12">
                    <Button
                        variant="default"
                        asChild
                        className="bg-[#1A1A1A] hover:bg-black text-white px-10 py-7 text-xs font-bold uppercase tracking-widest rounded-none"
                    >
                        <Link href="/">CONTINUE SHOPPING</Link>
                    </Button>
                </div>
            </main>
        </div>
    );
}
