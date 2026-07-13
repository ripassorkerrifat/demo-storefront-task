"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageViewDataLayer } from "@/lib/googleTagManager";

type TagManager = {
  tag_id?: string;
  measurement_id?: string;
};

type Props = {
  enabled?: boolean;
  tagManagers?: TagManager[];
};

declare global {
  interface Window {
    dataLayer: Record<string, any>[];
    gtag: (...args: any[]) => void;
    __gtmInitialized?: boolean;
    __gaInitialized?: boolean;
  }
}

export default function GoogleTagManager({ enabled, tagManagers }: Props) {
  const pathname = usePathname();
  const tagId = tagManagers?.[0]?.tag_id;
  const measurementId = tagManagers?.[0]?.measurement_id;

  useEffect(() => {
    if (!enabled || !tagId || typeof window === "undefined") return;
    if (window.__gtmInitialized) return;

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js",
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${tagId}`;
    document.head.appendChild(script);

    window.__gtmInitialized = true;
  }, [enabled, tagId]);

  useEffect(() => {
    if (!enabled || !measurementId || typeof window === "undefined") return;
    if (window.__gaInitialized) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId);

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    window.__gaInitialized = true;
  }, [enabled, measurementId]);

  useEffect(() => {
    if (!enabled || !tagId) return;
    trackPageViewDataLayer(pathname);
  }, [enabled, tagId, pathname]);

  return null;
}
