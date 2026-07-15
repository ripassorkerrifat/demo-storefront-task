"use client";

import React, {useState, useRef} from "react";
import {ZoomIn} from "lucide-react";

interface ZoomableImageProps {
    src: string;
    alt: string;
}

export const ZoomableImage = ({src, alt}: ZoomableImageProps) => {
    const [isZoomed, setIsZoomed] = useState(false);
    const [mousePosition, setMousePosition] = useState({x: 0, y: 0});
    const imageRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!imageRef.current) return;

        const {left, top, width, height} =
            imageRef.current.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;

        setMousePosition({x, y});
    };

    return (
        <div
            ref={imageRef}
            className="relative w-full max-h-[756px] overflow-hidden cursor-zoom-in"
            onMouseEnter={() => setIsZoomed(true)}
            onMouseLeave={() => setIsZoomed(false)}
            onMouseMove={handleMouseMove}>
            <div className="relative w-full">
                <img
                    src={src}
                    alt={alt}
                    className="w-full h-auto max-h-[756px] object-contain overflow-hidden transition-transform duration-200"
                    style={{
                        transform: isZoomed ? "scale(2.5)" : "scale(1)",
                        transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    }}
                />
                {isZoomed && (
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                        <ZoomIn className="w-3 h-3" />
                        <span>Zoomed</span>
                    </div>
                )}
            </div>
        </div>
    );
};
