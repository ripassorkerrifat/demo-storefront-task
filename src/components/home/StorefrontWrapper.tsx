"use client";

import {HeroBanner} from "./HeroBanner";
import {ProductGrid} from "../products/ProductGrid";
import {StorefrontHomeData} from "@/types/home";
import {Product} from "@/types/product";

interface StorefrontWrapperProps {
    storefrontHomeData?: StorefrontHomeData;
    featuredProducts?: Product[];
}

export function StorefrontWrapper({
    storefrontHomeData,
    featuredProducts,
}: StorefrontWrapperProps) {
    if (!storefrontHomeData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-red-500">Failed to load storefront data</p>
            </div>
        );
    }

    const heroSection = storefrontHomeData?.sections?.find(
        (section) => section.type === "hero_slider" && section.enabled,
    );

    const featuredSection = storefrontHomeData?.sections?.find(
        (section) => section.type === "featured_products" && section.enabled,
    );

    return (
        <>
            {heroSection &&
                heroSection.blocks &&
                heroSection.blocks.length > 0 && (
                    <HeroBanner
                        blocks={heroSection.blocks}
                        autoplay={heroSection.settings.autoplay}
                        autoplaySpeed={heroSection.settings.autoplay_speed}
                    />
                )}

            {featuredSection && (
                <ProductGrid
                    title={featuredSection.settings.title}
                    limit={
                        featuredSection.settings.limit
                            ? parseInt(featuredSection.settings.limit)
                            : null
                    }
                    orderBy={featuredSection.settings.order_by}
                    products={featuredProducts}
                />
            )}
        </>
    );
}
