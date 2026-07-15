"use client";

import React from "react";
import Image from "next/image";
import {Button} from "@/components/ui/button";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";

export function HeroSection() {
    const {data: storefront, isLoading} = useStoreFrontContext();

    if (isLoading) {
        return (
            <div className="relative h-[600px] bg-gray-100 animate-pulse">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                        <div className="h-8 w-48 bg-gray-200 rounded mx-auto mb-4"></div>
                        <div className="h-4 w-96 bg-gray-200 rounded mx-auto"></div>
                    </div>
                </div>
            </div>
        );
    }

    const {settings} = storefront || {};

    return (
        <section
            className="relative h-[600px] overflow-hidden"
            style={{
                backgroundColor: settings?.colors?.background || "#ffffff",
                color: settings?.colors?.text || "#333333",
            }}>
            <div
                className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30 z-10"
                style={{
                    background: `linear-gradient(90deg, ${settings?.colors?.background}CC 0%, ${settings?.colors?.background}33 100%)`,
                }}
            />

            <div className="absolute inset-0">
                <Image
                    src={settings?.social_logo || "/hero-bg.jpg"}
                    alt="Hero Background"
                    fill
                    className="object-cover"
                    priority
                />
            </div>

            <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
                <div className="max-w-2xl">
                    <h1
                        className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in"
                        style={{
                            fontFamily: `var(--font-family, ${settings?.typography?.font_family || "Inter"})`,
                            fontSize: `calc(${settings?.typography?.base_font_size} * 2.5)`,
                        }}>
                        {settings?.title || "Welcome to Our Store"}
                    </h1>

                    <p
                        className="text-lg md:text-xl mb-8 text-gray-200 animate-fade-in-up"
                        style={{animationDelay: "0.2s"}}>
                        {settings?.tag_line ||
                            settings?.description?.substring(0, 150) ||
                            "Discover amazing products at great prices"}
                    </p>

                    <div
                        className="flex gap-4 animate-fade-in-up"
                        style={{animationDelay: "0.4s"}}>
                        <Button
                            size="lg"
                            className="text-white hover:opacity-90 transition-opacity"
                            style={{
                                backgroundColor: settings?.colors?.primary,
                            }}>
                            Shop Now
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="bg-transparent border-white text-white hover:bg-white hover:text-black">
                            Learn More
                        </Button>
                    </div>
                </div>
            </div>

            {settings?.features?.back_to_top && (
                <button
                    onClick={() =>
                        window.scrollTo({top: 0, behavior: "smooth"})
                    }
                    className="fixed bottom-8 right-8 p-3 rounded-full shadow-lg transition-opacity hover:opacity-80 z-50"
                    style={{backgroundColor: settings.colors.primary}}>
                    <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 10l7-7m0 0l7 7m-7-7v18"
                        />
                    </svg>
                </button>
            )}
        </section>
    );
}
