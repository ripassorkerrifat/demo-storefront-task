"use client";

import React, {useState, useEffect} from "react";
import {useCart} from "@/components/cart/CartContext";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";

const FREE_SHIPPING_THRESHOLD = 1200;

export function AnnouncementBar() {
    const {cartTotal} = useCart();
    const {data: storefront} = useStoreFrontContext();
    const [mounted, setMounted] = useState(false);
    const currencySymbol =
        storefront?.settings?.currency_info?.currency_symbol || "৳";

    useEffect(() => {
        setMounted(true);
    }, []);

    // Avoid hydration mismatch by only showing dynamic progress on client
    const progress = mounted
        ? Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100)
        : 0;

    return (
        <div className="bg-black text-white py-2.5 text-[13px] font-medium tracking-tight flex items-center justify-center gap-5">
            <span>Free shipping on orders over {currencySymbol}1,200</span>
            <div className="w-[240px] h-[10px] border border-white rounded-full relative hidden sm:block overflow-hidden">
                <div
                    className="absolute left-0 top-0 h-full bg-white rounded-full transition-all duration-700 ease-out"
                    style={{width: `${progress}%`}}
                />
            </div>
        </div>
    );
}
