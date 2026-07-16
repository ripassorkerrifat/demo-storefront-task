"use client";

import React, {useState, useEffect, useRef} from "react";

import Image from "next/image";
import {FileText} from "lucide-react";
import {useCart} from "@/components/cart/CartContext";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {RadioGroup, RadioGroupItem} from "@/components/ui/radio-group";
import {cn} from "@/lib/utils";
import NextLink from "next/link";
import {useStoreFrontContext} from "@/context/useStoreFrontContext";
import {useGetShippingMethod} from "@/hooks/useShippingMethod";
import {ShippingMethod, PaymentMethod} from "@/types/checkout";
import {useCheckout} from "@/hooks/useCheckOut";
import {
    initCustomerData,
    trackInitiateCheckout,
    trackPurchase,
} from "@/lib/facebookPixel";
import {
    trackInitiateCheckoutDataLayer,
    trackPurchaseDataLayer,
} from "@/lib/googleTagManager";
import {useCreateIncompleteOrder} from "@/hooks/useIncompleteOrder";
import {useDebounce} from "@/hooks/useDebounce";
import {useDeviceOrderProtection} from "@/hooks/useDeviceOrderProtection";
import {OrderSuccessView} from "./components/OrderSuccessView";
import {CartDrawer} from "./components/CartDrawer";

interface CheckoutClientProps {
    initialPaymentMethods: {data: PaymentMethod[]} | null | undefined;
}

export default function CheckoutClient({
    initialPaymentMethods,
}: CheckoutClientProps) {
    const {
        cart,
        cartTotal,
        clearCart,
        removeFromCart,
        updateQuantity,
        cartCount,
        setIsDrawerOpen: setGlobalDrawerOpen,
    } = useCart();
    const {createOrder, isLoading: isCheckoutLoading} = useCheckout();
    const {mutateAsync: createIncompleteOrder} = useCreateIncompleteOrder();

    const [selectedShippingMethodId, setSelectedShippingMethodId] =
        useState<string>("");
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [orderId, setOrderId] = useState("");
    const [invoiceNo, setInvoiceNo] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const checkoutTrackedRef = useRef(false);
    const [isNoteOpen, setIsNoteOpen] = useState(false);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [hasMounted, setHasMounted] = useState(false);
    const [validationErrors, setValidationErrors] = useState<{
        fullName?: string;
        mobile?: string;
        address?: string;
        general?: string;
    }>({});

    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const {data: storefront} = useStoreFrontContext();
    const {data: shippingData, isLoading: isShippingLoading} =
        useGetShippingMethod(cartTotal, cartCount);
    const paymentData = initialPaymentMethods;
    const isPaymentLoading = false;

    const headerSettings = storefront?.header?.settings;
    const colors = storefront?.settings?.colors;
    const currencySymbol =
        storefront?.settings?.currency_info?.currency_symbol || "৳";
    const currencyCode = storefront?.settings?.currency_info?.currency || "BDT";
    const DeviceFakeOrderProtection =
        storefront?.fake_order_protection?.device_order_limit;

    const {canOrder, recordOrder, checkIfCanOrder, getFormattedRemainingTime} =
        useDeviceOrderProtection(DeviceFakeOrderProtection);

    const [formData, setFormData] = useState(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("checkout_user");
            if (saved) {
                return JSON.parse(saved);
            }
        }

        return {
            fullName: "",
            mobile: "",
            address: "",
        };
    });

    const [orderNote, setOrderNote] = useState("");
    const [selectedPaymentMethodId, setSelectedPaymentMethodId] =
        useState<string>("");

    const shippingMethods: ShippingMethod[] = shippingData?.data || [];
    const PaymentMethods: PaymentMethod[] = paymentData?.data || [];

    const activeShippingMethods = shippingMethods.filter(
        (method) => method.is_active === true,
    );
    const activePaymentMethods = PaymentMethods.filter(
        (method) => method.is_active === true,
    );

    const selectedMethod = activeShippingMethods.find(
        (m) => m.id === selectedShippingMethodId,
    );
    const shippingCost = selectedMethod?.charge || 0;

    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const finalTotal = Math.max(0, cartTotal + shippingCost);

    const debouncedFullName = useDebounce(formData.fullName, 1000);
    const debouncedMobile = useDebounce(formData.mobile, 1000);
    const debouncedAddress = useDebounce(formData.address, 1000);

    const debouncedCart = useDebounce(cart, 1000);

    const isSavingRef = useRef(false);
    const lastSavedDataRef = useRef<string>("");

    useEffect(() => {
        setHasMounted(true);
        setIsInitialLoad(false);
    }, []);

    useEffect(() => {
        setGlobalDrawerOpen(false);
    }, [setGlobalDrawerOpen]);

    useEffect(() => {
        if (activePaymentMethods.length > 0 && !selectedPaymentMethodId) {
            setSelectedPaymentMethodId(activePaymentMethods[0].id);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activePaymentMethods, selectedPaymentMethodId]);

    useEffect(() => {
        if (activeShippingMethods.length > 0 && !selectedShippingMethodId) {
            const insideDhaka = activeShippingMethods.find(
                (m) =>
                    m.name?.toLowerCase().includes("inside") ||
                    m.name?.toLowerCase().includes("dhaka"),
            );
            setSelectedShippingMethodId(
                insideDhaka?.id || activeShippingMethods[0].id,
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeShippingMethods, selectedShippingMethodId]);

    useEffect(() => {
        if (isInitialLoad && hasMounted) {
            setIsDrawerOpen(false);
        }
    }, [isInitialLoad, hasMounted]);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (
                !isConfirmed &&
                cart.length > 0 &&
                (formData.fullName || formData.mobile || formData.address)
            ) {
                e.preventDefault();
                e.returnValue = "";
            }
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () =>
            window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isConfirmed, cart.length, formData]);

    useEffect(() => {
        const saveIncompleteOrder = async () => {
            const phoneRegex = /^01[3-9]\d{8}$/;
            const isValidPhone = phoneRegex.test(debouncedMobile);

            if (
                !isValidPhone ||
                debouncedCart.length === 0 ||
                isConfirmed ||
                isProcessing
            ) {
                return;
            }

            const orderItems = debouncedCart.map((item) => {
                const calculatedPrice = (item?.price ?? 0) * item?.quantity;

                const orderItem: any = {
                    product_id: item?.id,
                    product_name: item?.name,
                    price: calculatedPrice,
                    quantity: item?.quantity,
                };

                if (calculatedPrice === 0) {
                    orderItem.price = 0;
                }

                if (item?.skuId) {
                    orderItem.sku_id = item.skuId;
                }

                return orderItem;
            });

            const calculatedTotal = orderItems.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0,
            );

            const dataKey = JSON.stringify({
                name: debouncedFullName,
                phone: debouncedMobile,
                address: debouncedAddress,
                items: orderItems,
                total: calculatedTotal,
            });

            if (lastSavedDataRef.current === dataKey) {
                return;
            }

            if (isSavingRef.current) {
                return;
            }

            const payload = {
                name: debouncedFullName || null,
                address: debouncedAddress || null,
                phone: debouncedMobile,
                total_amount: calculatedTotal.toString(),
                items: orderItems,
            };

            try {
                isSavingRef.current = true;
                await createIncompleteOrder(payload);
                lastSavedDataRef.current = dataKey;
            } catch (error) {
                console.error("Failed to save incomplete order:", error);
            } finally {
                isSavingRef.current = false;
            }
        };

        saveIncompleteOrder();
    }, [
        debouncedFullName,
        debouncedMobile,
        debouncedAddress,
        debouncedCart,
        isConfirmed,
        isProcessing,
        createIncompleteOrder,
    ]);

    const handleInputChange = (field: string, value: string) => {
        const updated = {...formData, [field]: value};
        setFormData(updated);

        if (typeof window !== "undefined") {
            localStorage.setItem("checkout_user", JSON.stringify(updated));
        }

        if (validationErrors[field as keyof typeof validationErrors]) {
            setValidationErrors({
                ...validationErrors,
                [field]: undefined,
            });
        }
    };

    useEffect(() => {
        if (storefront?.settings?.title) {
            document.title =
                "Checkout" + " " + "-" + " " + storefront?.settings?.title;
        }
    }, [storefront]);

    const getDomain = () => {
        if (typeof window !== "undefined") {
            return `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;
        }
        return "";
    };

    useEffect(() => {
        if (!cart.length || checkoutTrackedRef.current) return;

        trackInitiateCheckout(
            {
                id: orderId,
                value: finalTotal,
                currency: currencyCode,
                items: cart.map((item) => ({
                    id: item.skuId || item.id,
                    quantity: item.quantity,
                    item_price: item.price,
                })),
            },
            storefront?.facebook_pixel?.pixels?.[0]?.test_event_code,
        );

        if (storefront?.google_tag_manager?.enabled) {
            trackInitiateCheckoutDataLayer({
                id: orderId,
                value: finalTotal,
                currency: currencyCode,
                user_data: {
                    phone: formData.mobile,
                    first_name: formData.fullName,
                },
                items: cart.map((item) => ({
                    id: item.skuId || item.id,
                    name: item.name,
                    item_category: item.category,
                    item_brand: item.brand !== "N/A" ? item.brand || "" : "",
                    quantity: item.quantity,
                    item_price: item.price,
                })),
            });
        }

        checkoutTrackedRef.current = true;
    }, [
        cart.length,
        cart,
        finalTotal,
        orderId,
        storefront?.facebook_pixel?.pixels,
        storefront?.google_tag_manager?.enabled,
        currencyCode,
    ]);

    const handlePlaceOrder = async () => {
        if (isProcessing || isCheckoutLoading) return;

        if (DeviceFakeOrderProtection?.enabled) {
            const canPlace = checkIfCanOrder();
            if (!canPlace) {
                const timeLeft = getFormattedRemainingTime();
                setValidationErrors({
                    general: `You have already placed an order, please wait ${timeLeft} before placing another order.`,
                });
                return;
            }
        }

        setValidationErrors({});

        const errors: typeof validationErrors = {};
        if (!formData.fullName.trim()) {
            errors.fullName = "Please enter your full name.";
        }
        if (!formData.mobile.trim()) {
            errors.mobile = "Please enter your mobile number.";
        }
        if (!formData.address.trim()) {
            errors.address = "Please enter your full address.";
        }
        if (cart.length === 0) {
            errors.general = "Please add items to your cart first.";
        }
        if (!selectedShippingMethodId) {
            errors.general = "Please select a shipping method.";
        }

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            return;
        }

        setIsProcessing(true);

        const orderItems = cart.map((item) => ({
            product_id: item?.id,
            sku_id: item?.skuId || null,
            quantity: item?.quantity,
        }));

        const payload = {
            contact_name: formData.fullName,
            contact_phone: formData.mobile,
            shipping_address: formData.address,
            shipping_method_id: selectedShippingMethodId,
            shipping_charge: shippingCost,
            additional_note: orderNote || null,
            order_items: orderItems,
        };

        const response = await createOrder(payload);

        if (!response.success) {
            if (response.errors && typeof response.errors === "object") {
                const backendErrors: typeof validationErrors = {};

                const fieldMapping: Record<
                    string,
                    keyof typeof validationErrors
                > = {
                    contact_name: "fullName",
                    contact_phone: "mobile",
                    shipping_address: "address",
                };

                Object.entries(response.errors).forEach(([field, messages]) => {
                    const mappedField = fieldMapping[field];
                    if (mappedField) {
                        backendErrors[mappedField] = Array.isArray(messages)
                            ? messages[0]
                            : messages;
                    } else {
                        backendErrors.general = Array.isArray(messages)
                            ? messages[0]
                            : messages;
                    }
                });

                if (Object.keys(backendErrors).length > 0) {
                    setValidationErrors(backendErrors);
                    setIsProcessing(false);
                    return;
                }
            }

            if (typeof window !== "undefined") {
                localStorage.setItem("checkout_user", JSON.stringify(formData));
            }

            if (response.message) {
                setValidationErrors({general: response.message});
            }

            setIsProcessing(false);
            return;
        }

        const orderResult = response?.result;
        const customer = (response?.result as any)?.customer;

        if (!orderResult || !orderResult.id) {
            setValidationErrors({general: "Invalid response from server"});
            setIsProcessing(false);
            return;
        }

        if (DeviceFakeOrderProtection?.enabled) {
            recordOrder(orderResult.id);
        }

        setOrderId(orderResult.id);
        setInvoiceNo(orderResult.invoice_no);
        setIsConfirmed(true);

        if (customer) {
            initCustomerData(
                storefront?.facebook_pixel?.pixels?.[0]?.pixel_id,
                {
                    email: customer?.email,
                    phone: customer?.phone,
                    firstName: customer?.name,
                },
            );
        }

        trackPurchase(
            {
                id: orderResult?.invoice_no,
                order_id: orderResult?.id,
                value: finalTotal,
                currency: currencyCode,
                items: cart.map((item) => ({
                    id: item?.skuId || item?.id,
                    quantity: item?.quantity,
                    item_price: item?.price,
                })),
            },
            storefront?.facebook_pixel?.pixels?.[0]?.test_event_code,
        );

        if (storefront?.google_tag_manager?.enabled) {
            trackPurchaseDataLayer({
                transaction_id: orderResult?.invoice_no,
                order_id: orderResult?.id,
                user_id: customer?.id,
                shipping: shippingCost,
                value: finalTotal,
                currency: currencyCode,
                user_data: {
                    email: customer?.email,
                    phone: customer?.phone,
                    first_name: customer?.name,
                },
                items: cart.map((item) => ({
                    id: item?.skuId || item?.id,
                    name: item?.name,
                    item_category: item?.category,
                    item_brand: item?.brand !== "N/A" ? item?.brand || "" : "",
                    quantity: item?.quantity,
                    item_price: item?.price,
                })),
            });
        }

        const order = {
            id: orderResult.id,
            invoice_no: orderResult.invoice_no,
            items: cart,
            customerInfo: formData,
            shippingMethod: selectedMethod,
            orderNote,
            total: finalTotal,
            date: new Date().toISOString(),
            status: orderResult.status,
            payment_status: orderResult.payment_status,
        };

        if (typeof window !== "undefined") {
            const orders = JSON.parse(localStorage.getItem("orders") || "[]");
            orders.push(order);
            localStorage.setItem("orders", JSON.stringify(orders));
        }

        clearCart();
        if (typeof window !== "undefined") {
            window.scrollTo(0, 0);
        }

        setIsProcessing(false);
    };

    const renderProtectionWarning = () => {
        if (
            !DeviceFakeOrderProtection?.enabled ||
            DeviceFakeOrderProtection?.device_order_limit <= 0
        ) {
            return null;
        }

        {
            DeviceFakeOrderProtection?.enabled && !canOrder && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex-shrink-0">
                            <svg
                                className="h-5 w-5 text-red-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h4 className="text-sm font-semibold text-red-800">
                                Order Limit Reached
                            </h4>
                            <p className="text-sm text-red-700">
                                You have already placed an order from this
                                browser. Please wait{" "}
                                <strong>{getFormattedRemainingTime()}</strong>{" "}
                                before placing another order.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return null;
    };

    if (isConfirmed) {
        return (
            <OrderSuccessView
                order={{id: orderId, invoiceNo, formData}}
                branding={{
                    logo: headerSettings?.logo,
                    title: storefront?.settings?.title,
                    primaryColor: colors?.primary,
                }}
            />
        );
    }

    if (!hasMounted) {
        return (
            <div className="min-h-screen bg-white">
                <header className="fixed top-0 left-0 right-0 z-50">
                    <nav className="bg-white border-b border-border h-20 flex items-center">
                        <div className="container mx-auto px-4 flex items-center justify-between">
                            <div className="flex items-center gap-2 flex-shrink-0">
                                {headerSettings?.logo ? (
                                    <div className="w-[120px] h-[40px] bg-gray-200 animate-pulse rounded" />
                                ) : (
                                    <div className="w-24 h-6 bg-gray-200 animate-pulse rounded" />
                                )}
                            </div>
                            <div className="w-[120px] h-10 bg-gray-200 animate-pulse rounded"></div>
                        </div>
                    </nav>
                </header>
                <main className="container mx-auto px-0 pt-20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[calc(100vh-80px)]">
                        <div className="px-4 py-10 lg:py-16 lg:px-20 space-y-12">
                            <div className="space-y-6">
                                <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
                                <div className="space-y-6">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="space-y-2">
                                            <div className="h-5 w-24 bg-gray-200 animate-pulse rounded" />
                                            <div className="h-14 bg-gray-200 animate-pulse rounded" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="bg-[#F9F9F9] px-4 py-10 lg:py-16 lg:px-20">
                            <div className="h-64 bg-gray-200 animate-pulse rounded" />
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <header className="fixed top-0 left-0 right-0 z-50">
                <nav className="bg-white border-b border-border h-20 flex items-center">
                    <div className="container mx-auto px-4 flex items-center justify-between">
                        <NextLink
                            href="/"
                            className="flex items-center gap-2 flex-shrink-0">
                            {headerSettings?.logo ? (
                                <div className="h-10 w-[140px] flex items-center">
                                    <Image
                                        src={headerSettings.logo}
                                        alt={
                                            storefront?.settings?.title ||
                                            "Logo"
                                        }
                                        priority
                                        width={140}
                                        height={40}
                                        className="h-10 w-auto max-w-[140px] object-contain"
                                    />
                                </div>
                            ) : (
                                <span
                                    className="text-xl font-bold"
                                    style={{
                                        color: colors?.primary || "#000000",
                                    }}>
                                    {storefront?.settings?.title || "Store"}
                                </span>
                            )}
                        </NextLink>

                        <div className="flex items-center gap-2">
                            <CartDrawer
                                isOpen={isDrawerOpen}
                                onOpenChange={setIsDrawerOpen}
                                cart={cart}
                                cartCount={cartCount}
                                hasMounted={hasMounted}
                                finalTotal={finalTotal}
                                currencySymbol={currencySymbol}
                                primaryColor={colors?.primary}
                                backgroundColor={colors?.background}
                                onRemove={removeFromCart}
                                onUpdateQuantity={updateQuantity}
                            />
                        </div>
                    </div>
                </nav>
            </header>

            <main className="container mx-auto px-0 lg:pt-10 pt-24">
                <div className="grid grid-cols-1 lg:grid-cols-2 h-full">
                    <div className="px-4 lg:py-16 lg:px-20 space-y-8">
                        <section className="space-y-6">
                            <h2 className="text-lg font-bold mt-2 lg:mt-0 text-black">
                                Delivery
                            </h2>
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="fullName"
                                        className="text-[14px] font-medium text-gray-700">
                                        Full Name
                                        {validationErrors.fullName && (
                                            <span className="text-red-500 text-xs ml-2">
                                                *
                                            </span>
                                        )}
                                    </Label>
                                    <Input
                                        id="fullName"
                                        value={formData.fullName}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "fullName",
                                                e.target.value,
                                            )
                                        }
                                        className={cn(
                                            "h-14 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0",
                                            validationErrors.fullName
                                                ? "border-red-500 focus-visible:ring-red-500"
                                                : "border-gray-200 focus-visible:ring-black",
                                        )}
                                    />
                                    {validationErrors.fullName && (
                                        <p className="text-red-500 text-xs mt-1 animate-in slide-in-from-top-1">
                                            {validationErrors.fullName}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="mobile"
                                        className="text-[14px] font-medium text-gray-700">
                                        Mobile Number
                                        {validationErrors.mobile && (
                                            <span className="text-red-500 text-xs ml-2">
                                                *
                                            </span>
                                        )}
                                    </Label>
                                    <Input
                                        id="mobile"
                                        value={formData.mobile}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "mobile",
                                                e.target.value,
                                            )
                                        }
                                        className={cn(
                                            "h-14 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0",
                                            validationErrors.mobile
                                                ? "border-red-500 focus-visible:ring-red-500"
                                                : "border-gray-200 focus-visible:ring-black",
                                        )}
                                    />
                                    {validationErrors.mobile && (
                                        <p className="text-red-500 text-xs mt-1 animate-in slide-in-from-top-1">
                                            {validationErrors.mobile}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label
                                        htmlFor="address"
                                        className="text-[14px] font-medium text-gray-700">
                                        Full Address
                                        {validationErrors.address && (
                                            <span className="text-red-500 text-xs ml-2">
                                                *
                                            </span>
                                        )}
                                    </Label>
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "address",
                                                e.target.value,
                                            )
                                        }
                                        className={cn(
                                            "h-14 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0",
                                            validationErrors.address
                                                ? "border-red-500 focus-visible:ring-red-500"
                                                : "border-gray-200 focus-visible:ring-black",
                                        )}
                                    />
                                    {validationErrors.address && (
                                        <p className="text-red-500 text-xs mt-1 animate-in slide-in-from-top-1">
                                            {validationErrors.address}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {activeShippingMethods.length !== 0 && (
                            <section className="space-y-6">
                                <h2 className="text-lg font-bold text-black">
                                    Shipping Zone
                                </h2>

                                {isShippingLoading ? (
                                    <div className="space-y-3">
                                        {[1, 2, 3].map((i) => (
                                            <div
                                                key={i}
                                                className="border border-gray-200 rounded-md p-5">
                                                <div className="animate-pulse">
                                                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <RadioGroup
                                        value={selectedShippingMethodId}
                                        onValueChange={
                                            setSelectedShippingMethodId
                                        }
                                        className="space-y-0 border border-gray-200 rounded-md overflow-hidden">
                                        {activeShippingMethods.map((method) => (
                                            <div
                                                key={method.id}
                                                className={cn(
                                                    "flex items-center justify-between p-4 transition-all cursor-pointer",
                                                    selectedShippingMethodId ===
                                                        method.id
                                                        ? "bg-[#F5F7F9] border border-[#7B93A1] rounded-md"
                                                        : "bg-white",
                                                )}
                                                onClick={() =>
                                                    setSelectedShippingMethodId(
                                                        method.id,
                                                    )
                                                }>
                                                <div className="flex items-center gap-3">
                                                    <RadioGroupItem
                                                        value={method.id}
                                                        id={method.id}
                                                        className="border-gray-300 text-blue-500"
                                                    />
                                                    <div>
                                                        <Label
                                                            htmlFor={method.id}
                                                            className="font-medium text-[15px] cursor-pointer">
                                                            {method.name}
                                                        </Label>
                                                        {method.description && (
                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                {
                                                                    method.description
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className="font-bold text-[15px]">
                                                    {method.charge === 0
                                                        ? "Free"
                                                        : `${currencySymbol}${method.charge}`}
                                                </span>
                                            </div>
                                        ))}

                                        {activeShippingMethods.length === 0 && (
                                            <div className="p-5 text-center text-gray-500">
                                                No shipping methods available
                                            </div>
                                        )}
                                    </RadioGroup>
                                )}
                            </section>
                        )}

                        {activePaymentMethods.length !== 0 && (
                            <section className="space-y-6">
                                <h2 className="text-lg font-bold text-black">
                                    Payment
                                </h2>

                                {isPaymentLoading ? (
                                    <div className="space-y-3">
                                        {[1, 2].map((i) => (
                                            <div
                                                key={i}
                                                className="border border-gray-200 rounded-md p-5">
                                                <div className="animate-pulse">
                                                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                                                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <RadioGroup
                                        value={selectedPaymentMethodId}
                                        onValueChange={
                                            setSelectedPaymentMethodId
                                        }
                                        className="space-y-0 border border-gray-200 rounded-md overflow-hidden">
                                        {activePaymentMethods.map((method) => (
                                            <div
                                                key={method.id}
                                                className={cn(
                                                    "flex items-center justify-between p-4 transition-all cursor-pointer",
                                                    selectedPaymentMethodId ===
                                                        method.id
                                                        ? "bg-[#F5F7F9] border border-[#7B93A1] rounded-md"
                                                        : "bg-white",
                                                )}
                                                onClick={() =>
                                                    setSelectedPaymentMethodId(
                                                        method.id,
                                                    )
                                                }>
                                                <div className="flex items-center gap-3">
                                                    <RadioGroupItem
                                                        value={method?.id}
                                                        id={method?.id}
                                                        className="border-gray-300 text-blue-500"
                                                    />
                                                    <div>
                                                        <Label
                                                            htmlFor={method?.id}
                                                            className="font-medium text-[15px] cursor-pointer">
                                                            {method?.name}
                                                        </Label>
                                                        {method?.description && (
                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                {
                                                                    method?.description
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        {activePaymentMethods.length === 0 && (
                                            <div className="p-5 text-center text-gray-500">
                                                No payment methods available
                                            </div>
                                        )}
                                    </RadioGroup>
                                )}
                            </section>
                        )}

                        {renderProtectionWarning()}

                        {validationErrors.general && (
                            <div className="bg-red-50 border border-red-200 rounded-md p-4 animate-in slide-in-from-top-2">
                                <p className="text-red-600 text-sm font-medium">
                                    {validationErrors.general}
                                </p>
                            </div>
                        )}

                        <div className="pt-4 space-y-6 lg:pb-0">
                            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t z-50 lg:relative lg:p-0 lg:border-none lg:bg-transparent">
                                <Button
                                    variant="default"
                                    onClick={handlePlaceOrder}
                                    disabled={isProcessing || isCheckoutLoading}
                                    className="w-full h-16 bg-black hover:bg-black/90 text-white rounded-md text-[16px] font-bold shadow-md animate-pulse-scale uppercase tracking-tight disabled:opacity-50 disabled:cursor-not-allowed">
                                    {isProcessing || isCheckoutLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            <span>Processing...</span>
                                        </div>
                                    ) : (
                                        "Place Order"
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="lg:bg-[#F9F9F9] px-4 py-10 lg:py-16 lg:px-20 space-y-10 lg:border-l border-gray-100">
                        <div className="space-y-6">
                            {cart.map((item) => (
                                <div
                                    key={`${item.id}-${item?.skuId || ""}`}
                                    className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-20 h-20 bg-white rounded-xl border border-gray-200 flex-shrink-0">
                                            {item.image ? (
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover"
                                                    onError={(e) => {
                                                        const target =
                                                            e.target as HTMLImageElement;
                                                        target.style.display =
                                                            "none";
                                                        if (
                                                            target.parentElement
                                                        ) {
                                                            const fallback =
                                                                document.createElement(
                                                                    "div",
                                                                );
                                                            fallback.className =
                                                                "flex items-center justify-center h-full bg-gray-100";
                                                            fallback.innerHTML =
                                                                '<span className="text-gray-400 text-xs">No Image</span>';
                                                            target.parentElement.appendChild(
                                                                fallback,
                                                            );
                                                        }
                                                    }}
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-full bg-gray-100">
                                                    <span className="text-gray-400 text-xs">
                                                        No Image
                                                    </span>
                                                </div>
                                            )}
                                            <span className="absolute -top-2 -right-2 bg-black text-white text-[11px] w-6 h-6 flex items-center justify-center rounded-full font-bold border-2 border-white">
                                                {item.quantity}
                                            </span>
                                        </div>
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-[14px] leading-tight pr-8">
                                                {item?.name}
                                            </h3>
                                            {item.variations &&
                                                Object.keys(item.variations)
                                                    .length > 0 && (
                                                    <p className="text-xs text-gray-500">
                                                        {Object.entries(
                                                            item.variations,
                                                        ).map(
                                                            ([key, value]) => (
                                                                <span key={key}>
                                                                    {key}:{" "}
                                                                    {value}{" "}
                                                                </span>
                                                            ),
                                                        )}
                                                    </p>
                                                )}
                                        </div>
                                    </div>
                                    <span className="text-[14px] font-bold text-black whitespace-nowrap">
                                        {currencySymbol}
                                        {(
                                            item.price * item.quantity
                                        ).toLocaleString()}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="default"
                                    onClick={() => setIsNoteOpen(!isNoteOpen)}
                                    className={cn(
                                        "h-10 rounded-lg border-gray-200 bg-white hover:bg-black hover:text-white text-[13px] font-medium gap-2 px-4 shadow-sm",
                                        isNoteOpen && "border-black",
                                    )}>
                                    <FileText className="w-4 h-4" /> Add note
                                </Button>
                            </div>

                            {isNoteOpen && (
                                <div className="animate-in slide-in-from-top-2 fade-in duration-200">
                                    <Textarea
                                        placeholder="Enter your order note here..."
                                        value={orderNote}
                                        onChange={(e) =>
                                            setOrderNote(e.target.value)
                                        }
                                        className="min-h-[120px] bg-white border-gray-200 rounded-lg focus-visible:ring-1 focus-visible:ring-black p-4 text-[15px] placeholder:text-gray-400"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 pt-4 pb-24 lg:pb-0 border-t border-gray-100">
                            <div className="flex justify-between items-center text-[15px]">
                                <span className="text-black font-medium">
                                    Subtotal • {totalItems}{" "}
                                    {totalItems === 1 ? "item" : "items"}
                                </span>
                                <span className="font-bold text-black">
                                    {currencySymbol}
                                    {cartTotal.toLocaleString()}
                                </span>
                            </div>

                            <div className="flex justify-between items-center text-[15px]">
                                <span className="text-black font-medium">
                                    Shipping
                                </span>
                                <span className="font-bold text-black">
                                    {shippingCost === 0
                                        ? "Free"
                                        : `${currencySymbol}${shippingCost}`}
                                </span>
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                <span className="text-lg font-bold text-black">
                                    Total
                                </span>
                                <span className="text-xl font-bold text-black">
                                    {currencySymbol}
                                    {finalTotal.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
