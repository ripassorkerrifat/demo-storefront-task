"use client";

import {ReactNode, useEffect} from "react";
import {assets} from "@/assets/assets";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";

export function ThemeProvider({children}: {children: ReactNode}) {
    const {data: storefront} = useStoreFrontContext();

    useEffect(() => {
        const faviconUrl = storefront?.settings?.favicon || assets.favIcon.src;
        const favicon = document.querySelector(
            "link[rel*='icon']",
        ) as HTMLLinkElement | null;

        if (favicon) {
            favicon.href = faviconUrl;
        } else {
            const newFavicon = document.createElement("link");
            newFavicon.rel = "icon";
            newFavicon.href = faviconUrl;
            document.head.appendChild(newFavicon);
        }

        if (storefront?.settings) {
            const {colors, typography} = storefront.settings;

            document.documentElement.style.setProperty(
                "--primary-color",
                colors.primary,
            );
            document.documentElement.style.setProperty(
                "--secondary-color",
                colors.secondary,
            );
            document.documentElement.style.setProperty(
                "--text-color",
                colors.text,
            );
            document.documentElement.style.setProperty(
                "--background-color",
                colors.background,
            );
            document.documentElement.style.setProperty(
                "--base-font-size",
                typography.base_font_size,
            );

            if (typography.font_family) {
                document.documentElement.style.setProperty(
                    "--font-family",
                    typography.font_family,
                );

                const link = document.createElement("link");
                link.href = `https://fonts.googleapis.com/css2?family=${typography.font_family.replace(" ", "+")}&display=swap`;
                link.rel = "stylesheet";
                document.head.appendChild(link);
            }
        }
    }, [storefront]);

    return <>{children}</>;
}
