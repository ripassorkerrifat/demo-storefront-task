"use client";

import { HeroBanner } from './HeroBanner';
import { ProductGrid } from '../products/ProductGrid';
import { useStorefrontHome } from '@/hooks/useStoreFrontHome';

export function StorefrontWrapper() {
    const { data, isLoading, error } = useStorefrontHome();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-red-500">Failed to load storefront data</p>
            </div>
        );
    }

    const heroSection = data?.sections?.find(
        (section: any) => section.type === 'hero_slider' && section.enabled
    );

    const featuredSection = data?.sections?.find(
        (section: any) => section.type === 'featured_products' && section.enabled
    );

    return (
        <>
            {heroSection && heroSection.blocks && heroSection.blocks.length > 0 && (
                <HeroBanner
                    blocks={heroSection.blocks}
                    autoplay={heroSection.settings.autoplay}
                    autoplaySpeed={heroSection.settings.autoplay_speed}
                />
            )}

            {featuredSection && (
                <ProductGrid
                    title={featuredSection.settings.title}
                    limit={parseInt(featuredSection.settings.limit)}
                    orderBy={featuredSection.settings.order_by}
                />
            )}
        </>
    );
}