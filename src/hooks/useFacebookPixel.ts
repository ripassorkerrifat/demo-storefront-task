"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initFacebookPixel, trackPageView } from "@/lib/facebookPixel";
import { FacebookPixelResponse } from "@/types/facebookPixel";

export default function useFacebookPixel(pixelData?: FacebookPixelResponse) {

    const pathname = usePathname();


    useEffect(() => {
        if (!pixelData?.enabled) return;

        const pixel = pixelData.pixels?.[0];
        if (!pixel?.pixel_id) return;

        initFacebookPixel(pixel.pixel_id);
        trackPageView(pixel.test_event_code);
    }, [pixelData]);


    useEffect(() => {
        if (!pixelData?.enabled) return;

        const pixel = pixelData.pixels?.[0];
        trackPageView(pixel?.test_event_code);
    }, [pathname]);
}