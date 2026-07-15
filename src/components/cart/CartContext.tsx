"use client";

import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useRef,
    useMemo,
} from "react";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {validateCartAction} from "@/actions/products";

export interface CartItem {
    id: string;
    slug?: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    skuId?: string;
    variations?: Record<string, string>;
    category?: string;
    brand?: string;
    imageHint?: string;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (product: CartItem) => void;
    removeFromCart: (productId: string, skuId?: string) => void;
    updateQuantity: (productId: string, delta: number, skuId?: string) => void;
    cartCount: number;
    cartTotal: number;
    isDrawerOpen: boolean;
    setIsDrawerOpen: (open: boolean) => void;
    clearCart: () => void;
    isCartSidebarEnabled: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({children}: {children: React.ReactNode}) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isCartSidebarEnabled, setIsCartSidebarEnabled] =
        useState<boolean>(true);
    const {data: storefront, isLoading} = useStoreFrontContext();
    const isInitialized = useRef(false);
    const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const validatedCartSignatureRef = useRef("");

    useEffect(() => {
        if (!isInitialized.current) {
            const savedCart = localStorage.getItem("cart");
            if (savedCart) {
                try {
                    const parsedCart = JSON.parse(savedCart);
                    if (Array.isArray(parsedCart) && parsedCart.length > 0) {
                        setCart(parsedCart);
                    }
                } catch (e) {
                    console.error("Failed to load cart from localStorage", e);
                }
            }
            isInitialized.current = true;
        }
    }, []);

    // Throttle localStorage saves to prevent excessive writes
    useEffect(() => {
        if (isInitialized.current) {
            // Clear any pending save
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }

            // Schedule a new save after 1 second
            saveTimeoutRef.current = setTimeout(() => {
                localStorage.setItem("cart", JSON.stringify(cart));
            }, 1000);
        }

        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, [cart]);

    useEffect(() => {
        if (!isLoading && storefront) {
            const enabled =
                storefront?.settings?.features?.cart_sidebar ?? true;
            setIsCartSidebarEnabled(enabled);
        }
    }, [storefront, isLoading]);

    const cartValidationSignature = useMemo(() => {
        const uniqueKeys = Array.from(
            new Set(cart.map((item) => `${item.id}:${item.skuId ?? ""}`)),
        );

        uniqueKeys.sort();
        return uniqueKeys.join("|");
    }, [cart]);

    useEffect(() => {
        if (!isInitialized.current || cart.length === 0) {
            return;
        }

        if (validatedCartSignatureRef.current === cartValidationSignature) {
            return;
        }

        let isCancelled = false;

        const validateCartItems = async () => {
            const itemsWithSlug = cart.filter((item) => item.slug);

            if (itemsWithSlug.length === 0) {
                validatedCartSignatureRef.current = cartValidationSignature;
                return;
            }

            const productSlugs = Array.from(
                new Set(itemsWithSlug.map((item) => item.slug).filter(Boolean)),
            ) as string[];

            const validationResults = await validateCartAction(productSlugs);

            if (isCancelled || !validationResults) {
                return;
            }

            const unavailableProductSlugs = new Set(
                validationResults
                    .filter((result) => !result.exists)
                    .map((result) => result.slug),
            );

            validatedCartSignatureRef.current = cartValidationSignature;

            if (unavailableProductSlugs.size === 0) {
                return;
            }

            setCart((prev) =>
                prev.filter(
                    (item) =>
                        !item.slug || !unavailableProductSlugs.has(item.slug),
                ),
            );
        };

        validateCartItems();

        return () => {
            isCancelled = true;
        };
    }, [cart, cartValidationSignature]);

    const getCartItemKey = (productId: string, skuId?: string) => {
        return skuId ? `${productId}-${skuId}` : productId;
    };

    const addToCart = useCallback(
        (product: CartItem) => {
            const quantityToAdd = product.quantity || 1;

            setCart((prev) => {
                const key = getCartItemKey(product?.id, product?.skuId);
                const existingIndex = prev.findIndex(
                    (item) => getCartItemKey(item?.id, item?.skuId) === key,
                );

                if (existingIndex !== -1) {
                    const updated = [...prev];
                    updated[existingIndex] = {
                        ...updated[existingIndex],
                        quantity:
                            updated[existingIndex].quantity + quantityToAdd,
                    };
                    return updated;
                }
                return [
                    ...prev,
                    {
                        ...product,
                        quantity: quantityToAdd,
                    },
                ];
            });

            if (isCartSidebarEnabled) {
                setIsDrawerOpen(true);
            }
        },
        [isCartSidebarEnabled],
    );

    const removeFromCart = useCallback((productId: string, skuId?: string) => {
        setCart((prev) => {
            const key = getCartItemKey(productId, skuId);
            const filtered = prev.filter((item) => {
                const itemKey = getCartItemKey(item.id, item.skuId);
                return itemKey !== key;
            });
            return filtered;
        });
    }, []);

    const updateQuantity = useCallback(
        (productId: string, delta: number, skuId?: string) => {
            setCart((prev) => {
                const key = getCartItemKey(productId, skuId);
                const item = prev.find(
                    (item) => getCartItemKey(item.id, item.skuId) === key,
                );

                if (!item) return prev;

                const newQuantity = Math.max(1, item.quantity + delta);

                return prev.map((item) => {
                    const itemKey = getCartItemKey(item.id, item.skuId);
                    if (itemKey === key) {
                        return {...item, quantity: newQuantity};
                    }
                    return item;
                });
            });
        },
        [],
    );

    const clearCart = useCallback(() => {
        setCart([]);
        localStorage.removeItem("cart");
    }, []);

    // Memoize cart calculations to prevent unnecessary recalculations
    const cartCount = useMemo(
        () => cart.reduce((acc, item) => acc + item.quantity, 0),
        [cart],
    );

    const cartTotal = useMemo(
        () => cart.reduce((acc, item) => acc + item.price * item.quantity, 0),
        [cart],
    );

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                updateQuantity,
                cartCount,
                cartTotal,
                isDrawerOpen,
                setIsDrawerOpen,
                clearCart,
                isCartSidebarEnabled,
            }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}
