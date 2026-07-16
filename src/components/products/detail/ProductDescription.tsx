"use client";

import React, {useState, useRef, useEffect, FC} from "react";
import Link from "next/link";
import {ChevronRight} from "lucide-react";
import {cn} from "@/lib/utils";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

interface ProductDescriptionProps {
    description?: string;
    brand?: string;
    brandSlug?: string;
    category?: string;
    categorySlug?: string;
}

export const ProductDescription: FC<ProductDescriptionProps> = ({
    description,
    brand = "N/A",
    brandSlug,
    category = "N/A",
    categorySlug,
}) => {
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
    const [hasDescriptionOverflow, setHasDescriptionOverflow] = useState(false);
    const descriptionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsDescriptionExpanded(false);
    }, [description]);

    useEffect(() => {
        if (isDescriptionExpanded) return;

        const descriptionEl = descriptionRef.current;
        if (!descriptionEl) {
            setHasDescriptionOverflow(false);
            return;
        }

        const checkOverflow = () => {
            setHasDescriptionOverflow(
                descriptionEl.scrollHeight > descriptionEl.clientHeight + 1,
            );
        };

        const rafId = window.requestAnimationFrame(checkOverflow);
        window.addEventListener("resize", checkOverflow);

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", checkOverflow);
        };
    }, [description, isDescriptionExpanded]);

    return (
        <div className="pt-4 md:pt-6 space-y-2 w-full">
            {/* Long Description */}
            {description && description.length > 0 && (
                <div className="w-full">
                    <div
                        ref={descriptionRef}
                        className="text-gray-600 text-sm leading-relaxed overflow-hidden transition-all duration-300"
                        style={
                            isDescriptionExpanded
                                ? undefined
                                : {
                                      display: "-webkit-box",
                                      WebkitLineClamp: 5,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden",
                                  }
                        }
                        dangerouslySetInnerHTML={{
                            __html: description,
                        }}
                    />
                    {hasDescriptionOverflow && (
                        <button
                            onClick={() => setIsDescriptionExpanded((prev) => !prev)}
                            type="button"
                            className="mt-4 flex items-center gap-1 text-[14px] font-semibold text-gray-700 hover:text-black transition-colors">
                            {isDescriptionExpanded ? "See Less" : "See More"}
                            <ChevronRight
                                className={cn(
                                    "w-4 h-4 transition-transform",
                                    isDescriptionExpanded ? "-rotate-90" : "rotate-90",
                                )}
                            />
                        </button>
                    )}
                </div>
            )}

            {/* Accordion for Brand & Category Details */}
            <Accordion type="single" collapsible className="w-full">
                {(brand !== "N/A" || category !== "N/A") && (
                    <AccordionItem value="details" className="border-none">
                        <AccordionTrigger className="text-[13px] md:text-[14px] font-bold tracking-wider py-4 md:py-5 hover:no-underline text-gray-700">
                            Product Details
                        </AccordionTrigger>
                        <AccordionContent className="text-gray-600 text-sm">
                            <div className="space-y-1">
                                {brand !== "N/A" && (
                                    <p>
                                        <span className="font-medium">Brand:</span>{" "}
                                        {brandSlug ? (
                                            <Link
                                                href={`/brands/${brandSlug}`}
                                                className="text-[#FF4D00] hover:underline">
                                                {brand}
                                            </Link>
                                        ) : (
                                            brand
                                        )}
                                    </p>
                                )}
                                {category !== "N/A" && (
                                    <p>
                                        <span className="font-medium">Category:</span>{" "}
                                        {categorySlug ? (
                                            <Link
                                                href={`/categories/${categorySlug}`}
                                                className="text-[#FF4D00] hover:underline">
                                                {category}
                                            </Link>
                                        ) : (
                                            category
                                        )}
                                    </p>
                                )}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                )}
            </Accordion>
        </div>
    );
};
