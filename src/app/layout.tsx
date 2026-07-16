import type {Metadata} from "next";
export const revalidate = 3600; // ISR: Revalidate every 1 hour
import "./globals.css";
import Providers from "../provider/providers";
import {getStorefrontSettings} from "@/actions/storefront.actions";
import CustomHtmlInjector from "@/components/CustomHtmlInjector";
import {headers} from "next/headers";
import FacebookPixel from "@/components/FacebookPixel";
import GoogleTagManager from "@/components/GoogleTagManager";
import {stripHtmlAndLimit} from "@/lib/utils";
import {cache} from "react";

// Cached per-request: ensures generateMetadata() and RootLayout()
// share one API call instead of two within the same render.
const getCachedStorefrontSettings = cache(getStorefrontSettings);

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const host = headersList.get("host");

    const fullUrl = `${protocol}://${host}`;
    const storefront = await getCachedStorefrontSettings();
    const isVisible = storefront?.settings?.search_engine_visibility;

    return {
        title: `${storefront?.settings?.title} ${storefront?.settings?.tag_line != null ? " - " + storefront?.settings?.tag_line : ""}`,
        description: stripHtmlAndLimit(storefront?.settings?.description, 150),
        generator: "Boneek CMS",
        applicationName: "Boneek",
        keywords: [
            storefront?.settings?.title,
            storefront?.settings?.tag_line,
            "online store",
            "ecommerce",
            "buy online",
            "shop online",
            "best online store",
            "boneek",
        ].filter(Boolean),
        robots: isVisible ? "index, follow" : "noindex, nofollow",
        openGraph: {
            title:
                `${storefront?.settings?.title} ${storefront?.settings?.tag_line != null ? " - " + storefront?.settings?.tag_line : ""}` ||
                "",
            description: stripHtmlAndLimit(
                storefront?.settings?.description,
                150,
            ),
            url: fullUrl,
            images: [
                {
                    url: storefront?.settings?.social_logo || "",
                },
            ],
            type: "website",
        },
    };
}

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const storefront = await getCachedStorefrontSettings();

    const facebookPixel = storefront?.facebook_pixel;
    const googleTagManager = storefront?.google_tag_manager;
    const gtmTagId = googleTagManager?.tag_managers?.[0]?.tag_id;

    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `window.Boneek = { cms: "Boneek CMS", platform: "Boneek", version: "1.0" };`,
                    }}
                />
            </head>
            <body className="font-sans antialiased" suppressHydrationWarning>
                {googleTagManager?.enabled && gtmTagId && (
                    <noscript>
                        <iframe
                            src={`https://www.googletagmanager.com/ns.html?id=${gtmTagId}`}
                            height="0"
                            width="0"
                            style={{display: "none", visibility: "hidden"}}
                        />
                    </noscript>
                )}

                <FacebookPixel
                    enabled={facebookPixel?.enabled}
                    pixels={facebookPixel?.pixels}
                />

                <GoogleTagManager
                    enabled={googleTagManager?.enabled}
                    tagManagers={googleTagManager?.tag_managers}
                />

                {storefront?.custom_html?.head && (
                    <CustomHtmlInjector
                        html={storefront.custom_html.head}
                        isHead={true}
                    />
                )}

                {storefront?.custom_html?.body && (
                    <CustomHtmlInjector html={storefront.custom_html.body} />
                )}
                <Providers storefront={storefront}>
                    <main className="flex-grow">{children}</main>
                </Providers>
            </body>
        </html>
    );
}
