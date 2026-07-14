"use client";

import {useParams} from "next/navigation";
import {usePageDetails} from "@/hooks/usePage";
import {Footer} from "@/components/layout/Footer";
import {useEffect, useRef, useState} from "react";
import {useRouter} from "next/navigation";
import {useCart} from "@/components/cart/CartContext";
import {getProductDetails} from "@/apis/productsApi";
import {resolveProductInStock} from "@/lib/productStock";
import {toast} from "@/hooks/use-toast";
import {trackViewContent} from "@/lib/facebookPixel";
import {trackViewContentDataLayer} from "@/lib/googleTagManager";
import {StorefrontData} from "@/types/storeFront";

// Local type for page API response
interface PageData {
    title: string;
    content: string;
    template_type?: string;
    seo_title?: string;
    seo_description?: string;
    image_url?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    product?: any;
    [key: string]: any;
}

const resolveTrackedProductPrice = (product: any): number => {
    if (product?.product_type === "variable") {
        return typeof product?.price_range?.min === "number"
            ? product.price_range.min
            : 0;
    }

    const basePrice = typeof product?.price === "number" ? product.price : 0;
    const discountPrice = product?.discount_price;
    const hasValidDiscount =
        typeof discountPrice === "number" &&
        discountPrice >= 0 &&
        discountPrice < basePrice;

    return hasValidDiscount ? discountPrice : basePrice;
};

interface DynamicPageClientProps {
    storefront: StorefrontData | null;
    header: React.ReactNode;
}

export default function DynamicPageClient({
    storefront,
    header,
}: DynamicPageClientProps) {
    console.log(storefront);
    const router = useRouter();
    const {slug} = useParams();
    const pageSlug = slug as string;
    const buyNowInProgressRef = useRef(false);
    const [buyNowLoading, setBuyNowLoading] = useState(false);

    const {addToCart, clearCart, setIsDrawerOpen} = useCart();

    const currencyCode = storefront?.settings?.currency_info?.currency || "BDT";

    const {
        data: pageData,
        isLoading,
        error,
    } = usePageDetails(pageSlug, {
        enabled: !!pageSlug,
    });

    const typedPageData = pageData as PageData | null | undefined;

    useEffect(() => {
        if (storefront?.settings?.title && typedPageData?.title) {
            document.title = `${typedPageData.title} - ${storefront.settings.title}`;
        }
    }, [storefront, typedPageData]);

    useEffect(() => {
        const product = typedPageData?.product;

        if (!product?.id) {
            return;
        }

        const displayPrice = resolveTrackedProductPrice(product);

        if (storefront?.facebook_pixel?.enabled) {
            trackViewContent(
                {
                    id: product.id,
                    name: product.name || "",
                    price: displayPrice,
                    currency: currencyCode,
                },
                storefront?.facebook_pixel?.pixels?.[0]?.test_event_code,
            );
        }

        if (storefront?.google_tag_manager?.enabled) {
            trackViewContentDataLayer({
                id: product.id,
                name: product.name || "",
                price: displayPrice,
                item_category: product?.category?.name || "",
                item_brand: product?.brand?.name || "",
                currency: currencyCode,
            });
        }
    }, [
        typedPageData,
        storefront?.facebook_pixel?.enabled,
        storefront?.google_tag_manager?.enabled,
        storefront?.facebook_pixel?.pixels,
        currencyCode,
    ]);

    const extractBuyNowSlug = (href: string): string | null => {
        try {
            const parsedUrl = new URL(href, window.location.origin);
            const pathname = parsedUrl.pathname;

            const productBuyNowMatch = pathname.match(
                /^\/products\/([^/?#]+)\/buy-now\/?$/i,
            );
            if (productBuyNowMatch?.[1]) {
                return decodeURIComponent(productBuyNowMatch[1]);
            }

            return null;
        } catch {
            return null;
        }
    };

    const handleBuyNowLinkClick = async (
        event: React.MouseEvent<HTMLDivElement>,
    ) => {
        const clickedElement = event.target as HTMLElement;
        const anchor = clickedElement.closest("a");

        if (!anchor) {
            return;
        }

        const href = anchor.getAttribute("href");
        if (!href) {
            return;
        }

        const productSlug = extractBuyNowSlug(href);

        if (!productSlug) {
            return;
        }

        event.preventDefault();

        if (buyNowInProgressRef.current) {
            return;
        }

        buyNowInProgressRef.current = true;
        setBuyNowLoading(true);

        try {
            const product = await getProductDetails(productSlug);

            if (!product?.id) {
                router.push("/not-found");
                return;
            }

            const isInStock = resolveProductInStock(product);
            if (!isInStock) {
                toast({
                    title: "Out of stock",
                    description: "This product is currently out of stock.",
                });
                return;
            }

            const effectivePrice =
                typeof product?.discount_price === "number" &&
                product.discount_price >= 0 &&
                product.discount_price < (product.price ?? 0)
                    ? product.discount_price
                    : product?.product_type === "variable" &&
                        product?.price_range
                      ? product.price_range.min
                      : (product?.price ?? 0);

            const cartItem = {
                id: String(product.id),
                slug: product.slug || productSlug,
                name: product.name || "Product",
                price: effectivePrice,
                image: product.image_thumbnail || product.image || undefined,
                quantity: 1,
            };

            clearCart();
            setIsDrawerOpen(false);

            // Ensure previous cart state is flushed before adding the buy-now product.
            await new Promise((resolve) => setTimeout(resolve, 0));

            addToCart(cartItem);
            router.push("/checkout");
        } catch (error) {
            console.error("Buy now link handler failed:", error);
            alert("Failed to process Buy Now link. Please try again.");
        } finally {
            buyNowInProgressRef.current = false;
            setBuyNowLoading(false);
        }
    };

    const shouldShowLayout =
        (typedPageData?.template_type || "").toLowerCase() !== "landing page";

    return (
        <>
            {shouldShowLayout && header}
            <main className="min-h-screen w-full overflow-x-hidden">
                {isLoading && (
                    <div className="container mx-auto px-4 py-12">
                        <div className="max-w-4xl mx-auto">
                            <div className="h-10 w-64 bg-gray-200 animate-pulse rounded mb-6"></div>
                            <div className="space-y-4">
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-full"></div>
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-11/12"></div>
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-10/12"></div>
                            </div>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="container mx-auto px-4 py-12 text-center">
                        <h1 className="text-2xl font-bold text-red-600 mb-4">
                            Error Loading Page
                        </h1>
                        <p className="text-gray-600">
                            Unable to load page details.
                        </p>
                    </div>
                )}

                {!isLoading && !error && !typedPageData && (
                    <div className="container mx-auto px-4 py-12 text-center">
                        <h1 className="text-2xl font-bold text-gray-800 mb-4">
                            Page Not Found
                        </h1>
                        <p className="text-gray-600">
                            The page you're looking for doesn't exist.
                        </p>
                    </div>
                )}

                {typedPageData && (
                    <div className="container mx-auto px-4 py-12">
                        <div className="max-w-4xl mx-auto">
                            {shouldShowLayout && (
                                <h1 className="text-3xl md:text-4xl font-bold mb-4 md:mb-5 text-slate-900 tracking-tight">
                                    {typedPageData.title}
                                </h1>
                            )}

                            <div
                                className="text-slate-700 leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-3xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-slate-900 [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-2xl [&_h3]:font-bold [&_h3]:tracking-tight [&_h3]:text-slate-900 [&_h4]:mt-6 [&_h4]:mb-2 [&_h4]:text-xl [&_h4]:font-semibold [&_h4]:text-slate-900 [&_p]:mb-4 [&_p]:text-[17px] [&_p]:leading-8 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-8 [&_ul]:space-y-1.5 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-8 [&_ol]:space-y-1.5 [&_li]:pl-1 [&_li]:leading-7 [&_li[data-list='bullet']]:list-disc [&_li:not([data-list='bullet'])]:list-decimal [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:bg-slate-100/70 [&_blockquote]:py-4 [&_blockquote]:pl-5 [&_blockquote]:pr-4 [&_blockquote]:italic [&_hr]:my-8 [&_hr]:border-slate-200 [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_figure]:my-6 [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-slate-500 [&_table]:my-5 [&_table]:w-full [&_table]:table-fixed [&_table]:border-collapse [&_table]:rounded-xl [&_table]:border [&_table]:border-black [&_tr]:border-b [&_tr]:border-black [&_th]:border-r [&_th]:border-black [&_th]:px-4 [&_th]:py-3 [&_th]:text-left [&_th]:text-sm [&_th]:font-semibold [&_th]:text-slate-800 [&_th]:align-middle [&_th]:break-words [&_td]:border-r [&_td]:border-black [&_td]:px-4 [&_td]:py-3 [&_td]:align-middle [&_td]:break-words [&_td]:whitespace-normal [&_tr:last-child]:border-b-0 [&_tr_th:last-child]:border-r-0 [&_tr_td:last-child]:border-r-0 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_pre]:my-6 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-950 [&_pre]:p-4 [&_pre]:text-slate-100 [&_a]:font-medium [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-blue-700 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_span.ql-ui]:hidden"
                                onClick={handleBuyNowLinkClick}
                                dangerouslySetInnerHTML={{
                                    __html: typedPageData.content,
                                }}
                            />

                            {buyNowLoading && (
                                <p className="mt-4 text-sm text-slate-500">
                                    Processing buy now...
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </main>

            {shouldShowLayout && <Footer storefront={storefront} />}
        </>
    );
}
