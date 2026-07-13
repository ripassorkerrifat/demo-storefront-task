"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Pixel = {
    pixel_id: string;
    test_event_code?: string;
};

type Props = {
    enabled?: boolean;
    pixels?: Pixel[];
};

declare global {
    interface Window {
        fbq: (...args: any[]) => void;
        _fbq?: any;
    }
}

export default function FacebookPixel({ enabled, pixels }: Props) {
    const pathname = usePathname();

    useEffect(() => {
        if (!enabled) return;

        const pixel = pixels?.[0];
        if (!pixel?.pixel_id) return;

        if (typeof window.fbq !== "undefined") return;

        (function (f: any, b: Document, e: string, v: string) {
            if (f.fbq) return;

            const n: any = function (...args: any[]) {
                n.callMethod
                    ? n.callMethod.apply(n, args)
                    : n.queue.push(args);
            };

            if (!f._fbq) f._fbq = n;

            n.push = n;
            n.loaded = true;
            n.version = "2.0";
            n.queue = [];

            const t = b.createElement(e) as HTMLScriptElement;
            t.async = true;
            t.src = v;

            const s = b.getElementsByTagName(e)[0];
            s.parentNode?.insertBefore(t, s);

            f.fbq = n;
        })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

        (window.fbq as (...args: any[]) => void)("init", pixel.pixel_id);

        (window.fbq as (...args: any[]) => void)("track", "PageView", {}, {
            test_event_code: pixel.test_event_code,
        });

    }, [enabled, pixels]);

    useEffect(() => {
        if (!enabled || typeof window.fbq === "undefined") return;

        const pixel = pixels?.[0];

        (window.fbq as (...args: any[]) => void)("track", "PageView", {}, {
            test_event_code: pixel?.test_event_code,
        });

    }, [pathname]);

    return null;
}