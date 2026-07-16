"use client";

import {useEffect, useRef} from "react";
import {useParams, useRouter} from "next/navigation";
import {getProductDetails} from "@/actions/product.actions";
import {useCart} from "@/components/cart/CartContext";
import {toast} from "@/hooks/use-toast";
import {resolveProductInStock} from "@/lib/productStock";

export default function ProductBuyNowPage() {
    const router = useRouter();
    const {id} = useParams();
    const productSlug = id as string;
    const inProgressRef = useRef(false);

    const {addToCart, clearCart, setIsDrawerOpen} = useCart();

    useEffect(() => {
        if (!productSlug || inProgressRef.current) {
            return;
        }

        const processBuyNow = async () => {
            inProgressRef.current = true;

            try {
                const product = await getProductDetails(productSlug);

                if (!product?.id) {
                    router.replace("/not-found");
                    return;
                }

                const isInStock = resolveProductInStock(product);
                if (!isInStock) {
                    toast({
                        title: "Out of stock",
                        description: "This product is currently out of stock.",
                    });
                    router.replace(`/products/${productSlug}`);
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

                clearCart();
                setIsDrawerOpen(false);

                // Keep buy-now cart replacement deterministic by clearing first, then adding one item.
                await new Promise((resolve) => setTimeout(resolve, 0));

                addToCart({
                    id: String(product.id),
                    slug: product.slug || productSlug,
                    name: product.name || "Product",
                    price: effectivePrice,
                    image:
                        product.image_thumbnail || product.image || undefined,
                    quantity: 1,
                });

                router.replace("/checkout");
            } catch (error) {
                console.error("Direct buy-now handler failed:", error);
                toast({
                    title: "Something went wrong",
                    description: "Failed to process buy now. Please try again.",
                });
                router.replace("/");
            }
        };

        processBuyNow();
    }, [productSlug, addToCart, clearCart, setIsDrawerOpen, router]);

    return (
        <main className="min-h-screen flex items-center justify-center px-4">
            <p className="text-sm text-slate-500">Processing buy now...</p>
        </main>
    );
}
