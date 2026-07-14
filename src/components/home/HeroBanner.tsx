"use client";

import React, {useState, useEffect} from "react";
import {cn} from "@/lib/utils";
import Link from "next/link";
import {HeroBlock} from "@/types/home";

interface HeroBannerProps {
    blocks?: HeroBlock[];
    autoplay?: boolean;
    autoplaySpeed?: number;
}

export function HeroBanner({
    blocks = [],
    autoplay = true,
    autoplaySpeed = 5,
}: HeroBannerProps) {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const speed = autoplaySpeed && autoplaySpeed > 0 ? autoplaySpeed : 5;

        if (!autoplay || blocks.length <= 1) {
            return;
        }

        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % blocks.length);
        }, speed * 1000);

        return () => {
            clearInterval(timer);
        };
    }, [autoplay, blocks.length, autoplaySpeed]);

    useEffect(() => {
        setCurrent(0);
    }, [blocks.length]);

    if (!blocks || blocks.length === 0) {
        return null;
    }

    return (
        <div className="relative h-[180px] sm:h-[320px] md:h-[380px] lg:h-[520px] xl:h-[550px] w-full overflow-hidden bg-gray-100">
            {blocks.map((slide, index) => (
                <div
                    key={index}
                    className={cn(
                        "absolute inset-0 transition-opacity duration-1000 ease-in-out",
                        index === current
                            ? "opacity-100 z-10"
                            : "opacity-0 z-0",
                    )}>
                    {slide.url ? (
                        <Link href={slide.url} className="block w-full h-full">
                            <img
                                src={slide.image}
                                alt={`Banner ${index + 1}`}
                                className="w-full h-full object-cover"
                            />
                        </Link>
                    ) : (
                        <img
                            src={slide.image}
                            alt={`Banner ${index + 1}`}
                            className="w-full h-full object-cover"
                        />
                    )}
                </div>
            ))}

            {blocks.length > 1 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                    {blocks.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrent(i)}
                            className={cn(
                                "h-2 rounded-full transition-all duration-300",
                                i === current
                                    ? "bg-white w-8"
                                    : "bg-white/40 w-2 hover:bg-white/60",
                            )}
                            aria-label={`Go to slide ${i + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
