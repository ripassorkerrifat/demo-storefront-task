"use client";

import React, {useState, useEffect, FC, useRef} from "react";
import {
    ShoppingBag,
    Menu,
    X,
    ChevronDown,
    ChevronRight,
    Trash2,
    Minus,
    Plus,
    Search,
} from "lucide-react";
import {useCart} from "@/components/cart/CartContext";
import {Button} from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import {IoBagOutline} from "react-icons/io5";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import NextLink from "next/link";
import Image from "next/image";
import {useDebounce} from "@/hooks/useDebounce";
import {Input} from "@/components/ui/input";
import {useGetProducts} from "@/hooks/useProducts";
import {Product} from "@/types/product";
import {StorefrontData} from "@/types/storeFront";
import {useRouter, useSearchParams, usePathname} from "next/navigation";
import {searchProductsAction} from "@/actions/products";

export const getDisplayPrice = (product: Product): number => {
    if (product.product_type === "variable" && product.price_range) {
        return product.price_range.min;
    }
    return product.price;
};

export interface MenuItemType {
    id?: string;
    label: string;
    url?: string;
    href?: string;
    order?: number;
    items?: MenuItemType[];
}

export interface CartItem {
    id: string;
    skuId?: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    variations?: Record<string, string>;
}

// 1. SKELETON COMPONENT
const HeaderSkeleton: FC = () => {
    return (
        <header className="fixed top-0 left-0 right-0 z-50">
            <nav className="bg-white border-b border-border h-[70px] flex items-center">
                <div className="container mx-auto px-4 flex items-center justify-between">
                    <div className="w-[120px] h-10 bg-gray-200 animate-pulse rounded"></div>
                    <div className="hidden lg:flex gap-8">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="w-16 h-4 bg-gray-200 animate-pulse rounded"></div>
                        ))}
                    </div>
                    <div className="w-6 h-6 rounded-[5px] bg-gray-200 animate-pulse"></div>
                </div>
            </nav>
        </header>
    );
};

// 2. DESKTOP NAVIGATION COMPONENT
interface DesktopMenuProps {
    menuItems: MenuItemType[];
    mounted: boolean;
    renderDropdownItems: (items: MenuItemType[]) => React.ReactNode;
}

const DesktopMenu: FC<DesktopMenuProps> = ({
    menuItems,
    mounted,
    renderDropdownItems,
}) => {
    return (
        <div className="hidden xl:flex items-center gap-8">
            {menuItems.slice(0, 7).map((item) =>
                mounted && item.items && item.items.length > 0 ? (
                    <DropdownMenu key={item.id} modal={false}>
                        <DropdownMenuTrigger className="flex items-center gap-1 text-[13px] font-bold hover:text-gray-600 transition-colors outline-none uppercase tracking-wide">
                            {item.label}{" "}
                            <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            className="w-52 p-1.5 mt-2 shadow-xl border-border/50">
                            {renderDropdownItems(item.items)}
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : (
                    <NextLink
                        key={item.id}
                        href={item.url || item.href || "#"}
                        className="text-[13px] font-bold hover:text-gray-600 transition-colors uppercase tracking-wide">
                        {item.label}
                    </NextLink>
                ),
            )}
            {menuItems.length > 7 && (
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger className="flex items-center gap-1 text-[13px] font-bold hover:text-gray-600 transition-colors outline-none uppercase tracking-wide">
                        More <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="start"
                        className="w-52 p-1.5 mt-2 shadow-xl border-border/50">
                        {menuItems
                            .slice(7)
                            .map((item: MenuItemType, idx: number) =>
                                item.items && item.items.length > 0 ? (
                                    <DropdownMenuSub key={item.id || idx}>
                                        <DropdownMenuSubTrigger
                                            className="flex items-center justify-between gap-2 px-3 py-2 cursor-pointer outline-none
                     hover:bg-black hover:text-white
                     focus:bg-black focus:text-white
                     data-[state=open]:bg-black data-[state=open]:text-white
                     transition-colors">
                                            <span className="text-[13px] font-medium">
                                                {item.label}
                                            </span>
                                        </DropdownMenuSubTrigger>
                                        <DropdownMenuSubContent className="min-w-[180px] p-1 ml-1">
                                            {renderDropdownItems(item.items)}
                                        </DropdownMenuSubContent>
                                    </DropdownMenuSub>
                                ) : (
                                    <DropdownMenuItem
                                        key={item.id || idx}
                                        asChild>
                                        <NextLink
                                            href={item.url || item.href || "#"}
                                            className="w-full text-[13px] px-3 py-2 cursor-pointer hover:bg-black hover:text-white transition-colors">
                                            {item.label}
                                        </NextLink>
                                    </DropdownMenuItem>
                                ),
                            )}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
    );
};

// 3. DESKTOP SEARCH COMPONENT
interface DesktopSearchProps {
    isSearchOpen: boolean;
    searchContainerRef: React.RefObject<HTMLDivElement | null>;
    inputRef: React.RefObject<HTMLInputElement | null>;
    searchQuery: string;
    handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    clearSearch: () => void;
    showResults: boolean;
    debouncedSearch: string;
    isSearching: boolean;
    searchResults: Product[];
    currencySymbol: string;
    colors: any;
    totalResults: number;
    handleResultClick: () => void;
    handleSearchIconClick: () => void;
}

const DesktopSearch: FC<DesktopSearchProps> = ({
    isSearchOpen,
    searchContainerRef,
    inputRef,
    searchQuery,
    handleSearchChange,
    clearSearch,
    showResults,
    debouncedSearch,
    isSearching,
    searchResults,
    currencySymbol,
    colors,
    totalResults,
    handleResultClick,
    handleSearchIconClick,
}) => {
    return (
        <div
            className="hidden md:flex relative items-center gap-2"
            ref={searchContainerRef}>
            <div className="relative">
                {isSearchOpen && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 z-50">
                        <div className="relative" style={{width: "280px"}}>
                            <Input
                                ref={inputRef}
                                type="text"
                                placeholder="Search products..."
                                value={searchQuery}
                                onChange={handleSearchChange}
                                className="w-full pl-10 pr-10 py-2 border-gray-200 focus-visible:ring-black"
                            />
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            {searchQuery && (
                                <button
                                    onClick={clearSearch}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                    type="button">
                                    <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                                </button>
                            )}
                        </div>

                        {showResults && debouncedSearch && (
                            <div className="absolute top-full right-0 mt-2 w-[280px] bg-white rounded-md shadow-lg border z-50">
                                <div className="max-h-96 overflow-y-auto">
                                    {isSearching ? (
                                        <div className="p-4 text-center">
                                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900 mx-auto"></div>
                                            <p className="text-sm text-gray-500 mt-2">
                                                Searching...
                                            </p>
                                        </div>
                                    ) : searchResults.length > 0 ? (
                                        <>
                                            {searchResults.map(
                                                (product: Product) => (
                                                    <NextLink
                                                        key={product?.id}
                                                        href={`/products/${product?.slug}`}
                                                        className="block p-3 hover:bg-gray-50 transition-colors border-b last:border-b-0"
                                                        onClick={
                                                            handleResultClick
                                                        }>
                                                        <div className="flex items-center gap-3">
                                                            {product.image && (
                                                                <div className="relative w-12 h-12 flex-shrink-0">
                                                                    <Image
                                                                        src={
                                                                            product.image
                                                                        }
                                                                        alt={
                                                                            product.name
                                                                        }
                                                                        fill
                                                                        className="object-cover rounded-md"
                                                                    />
                                                                </div>
                                                            )}
                                                            <div className="flex-grow min-w-0">
                                                                <h4 className="font-medium text-sm truncate">
                                                                    {
                                                                        product.name
                                                                    }
                                                                </h4>
                                                                <p className="text-xs text-gray-500 mt-1">
                                                                    {
                                                                        currencySymbol
                                                                    }
                                                                    {getDisplayPrice(
                                                                        product,
                                                                    )}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </NextLink>
                                                ),
                                            )}
                                            <NextLink
                                                href={`/search?q=${encodeURIComponent(debouncedSearch)}`}
                                                className="block p-3 text-center text-sm font-medium hover:bg-gray-50 transition-colors"
                                                style={{
                                                    color:
                                                        colors?.primary ||
                                                        "#000000",
                                                }}
                                                onClick={handleResultClick}>
                                                View all results ({totalResults}
                                                )
                                            </NextLink>
                                        </>
                                    ) : (
                                        <div className="p-4 text-center">
                                            <p className="text-sm text-gray-500">
                                                No products found for "
                                                {debouncedSearch}"
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <Button
                    variant="link"
                    size="icon"
                    onClick={handleSearchIconClick}
                    className="text-black flex-shrink-0"
                    style={{color: colors?.primary}}>
                    <Search className="w-5 h-5" />
                </Button>
            </div>
        </div>
    );
};

// 4. MOBILE SEARCH COMPONENT
interface MobileSearchProps {
    isMobileSearchOpen: boolean;
    setIsMobileSearchOpen: (open: boolean) => void;
    mobileSearchRef: React.RefObject<HTMLDivElement | null>;
    inputRef: React.RefObject<HTMLInputElement | null>;
    searchQuery: string;
    handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    clearSearch: () => void;
    showResults: boolean;
    debouncedSearch: string;
    isSearching: boolean;
    searchResults: Product[];
    currencySymbol: string;
    handleResultClick: () => void;
}

const MobileSearch: FC<MobileSearchProps> = ({
    isMobileSearchOpen,
    setIsMobileSearchOpen,
    mobileSearchRef,
    inputRef,
    searchQuery,
    handleSearchChange,
    clearSearch,
    showResults,
    debouncedSearch,
    isSearching,
    searchResults,
    currencySymbol,
    handleResultClick,
}) => {
    if (!isMobileSearchOpen) return null;

    return (
        <div
            ref={mobileSearchRef}
            className="md:hidden fixed inset-0 bg-white z-50 flex flex-col">
            <div className="p-4 border-b flex items-center gap-3">
                <Button
                    variant="default"
                    size="icon"
                    onClick={() => {
                        setIsMobileSearchOpen(false);
                        clearSearch();
                    }}>
                    <X className="w-5 h-5" />
                </Button>
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                        ref={inputRef}
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="w-full pl-10 pr-10 py-2 border-gray-200 focus-visible:ring-black"
                        autoFocus
                    />
                    {searchQuery && (
                        <button
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                            type="button">
                            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {showResults && debouncedSearch ? (
                    isSearching ? (
                        <div className="p-8 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                            <p className="text-sm text-gray-500 mt-4">
                                Searching...
                            </p>
                        </div>
                    ) : searchResults.length > 0 ? (
                        <div className="divide-y">
                            {searchResults.map((product: Product) => (
                                <NextLink
                                    key={product?.id}
                                    href={`/products/${product?.slug}`}
                                    className="block p-4 hover:bg-gray-50 transition-colors"
                                    onClick={handleResultClick}>
                                    <div className="flex items-center gap-3">
                                        {product?.image && (
                                            <div className="relative w-16 h-16 flex-shrink-0">
                                                <Image
                                                    src={product?.image}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover rounded-md"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-grow min-w-0">
                                            <h4 className="font-medium text-base">
                                                {product.name}
                                            </h4>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {currencySymbol}
                                                {getDisplayPrice(product)}
                                            </p>
                                        </div>
                                    </div>
                                </NextLink>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center">
                            <p className="text-gray-500">
                                No products found for "{debouncedSearch}"
                            </p>
                        </div>
                    )
                ) : (
                    <div className="p-8 text-center text-gray-400">
                        <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>Start typing to search products...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// 5. SHOPPING CART DRAWER COMPONENT
interface CartDrawerProps {
    isDrawerOpen: boolean;
    setIsDrawerOpen: (open: boolean) => void;
    colors: any;
    cartCount: number;
    cart: CartItem[];
    removeFromCart: (id: string, skuId?: string) => void;
    updateQuantity: (id: string, change: number, skuId?: string) => void;
    currencySymbol: string;
    finalTotal: number;
}

const CartDrawer: FC<CartDrawerProps> = ({
    isDrawerOpen,
    setIsDrawerOpen,
    colors,
    cartCount,
    cart,
    removeFromCart,
    updateQuantity,
    currencySymbol,
    finalTotal,
}) => {
    return (
        <Sheet modal={false} open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="default"
                    size="icon"
                    className="relative text-black group"
                    style={{
                        color: colors?.primary,
                        backgroundColor: colors?.background,
                    }}>
                    <IoBagOutline className="w-5 h-5" />
                    {cartCount > 0 && (
                        <span
                            style={{
                                color: "#ffffff",
                                backgroundColor: colors?.primary,
                            }}
                            className="absolute top-1 right-1 text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold border-2 border-white">
                            {cartCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[85%] sm:w-full p-0 flex flex-col gap-0 border-none shadow-2xl">
                <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b">
                    <SheetTitle className="text-2xl font-bold">Cart</SheetTitle>
                    <Button
                        variant="default"
                        type="button"
                        size="icon"
                        onClick={() => setIsDrawerOpen(false)}
                        className="h-8 w-8 rounded-full">
                        <X className="w-4 h-4" />
                    </Button>
                </div>

                <div className="flex-grow overflow-y-auto px-6 divide-y">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 py-20">
                            <ShoppingBag className="w-16 h-16 opacity-20" />
                            <p className="text-sm font-medium">
                                Your bag is empty
                            </p>
                        </div>
                    ) : (
                        cart.map((item) => (
                            <div
                                key={`${item.id}-${item.skuId || ""}`}
                                className="py-6 flex gap-4 relative group">
                                <div className="w-20 h-20 bg-gray-50 flex-shrink-0 border rounded-lg overflow-hidden relative">
                                    {item.image ? (
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            className="object-cover"
                                            onError={(e) => {
                                                const target =
                                                    e.target as HTMLImageElement;
                                                target.style.display = "none";
                                                if (target.parentElement) {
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
                                </div>

                                <div className="flex-grow space-y-1">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-bold text-[14px] leading-tight pr-8">
                                                {item?.name}
                                            </h3>
                                            {item.variations &&
                                                Object.keys(item.variations)
                                                    .length > 0 && (
                                                    <p className="text-xs text-gray-500 mt-1">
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
                                        <button
                                            style={{color: colors?.primary}}
                                            onClick={() =>
                                                removeFromCart(
                                                    item.id,
                                                    item.skuId,
                                                )
                                            }
                                            className="text-gray-300 hover:text-red-500 transition-colors"
                                            aria-label="Remove item">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-sm">
                                            {currencySymbol}
                                            {item.price.toLocaleString()}
                                        </span>
                                    </div>

                                    <div className="pt-2">
                                        <div className="inline-flex items-center border border-gray-200 rounded-sm overflow-hidden">
                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        -1,
                                                        item.skuId,
                                                    )
                                                }
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50"
                                                aria-label="Decrease quantity">
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="w-8 text-center text-xs font-bold">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        1,
                                                        item.skuId,
                                                    )
                                                }
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-50"
                                                aria-label="Increase quantity">
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="p-6 bg-white space-y-6 border-t">
                        <div className="flex justify-between items-center">
                            <span className="text-lg font-bold">Total</span>
                            <span className="text-lg font-bold">
                                {currencySymbol}
                                {finalTotal.toLocaleString()}
                            </span>
                        </div>

                        <Button
                            asChild
                            className="w-full rounded-[8px] text-white py-6 text-sm font-bold tracking-widest uppercase animate-pulse-scale"
                            variant="default"
                            onClick={() => setIsDrawerOpen(false)}
                            style={{backgroundColor: colors?.primary}}>
                            <NextLink href="/checkout">CHECK OUT</NextLink>
                        </Button>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    );
};

// 6. MOBILE NAVIGATION MENU COMPONENT
interface MobileMenuProps {
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    colors: any;
    storefront: any;
    menuItems: MenuItemType[];
    expandedItems: Set<string>;
    toggleMenuItem: (id: string) => void;
    closeMobileMenu: () => void;
}

const MobileMenu: FC<MobileMenuProps> = ({
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    colors,
    storefront,
    menuItems,
    expandedItems,
    toggleMenuItem,
    closeMobileMenu,
}) => {
    return (
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="link"
                    size="icon"
                    className="xl:hidden text-black">
                    <Menu className="w-6 h-6" />
                </Button>
            </SheetTrigger>
            <SheetContent
                side="left"
                className="w-[85%] sm:w-[320px] p-0 flex flex-col border-none shadow-2xl bg-white">
                <SheetHeader className="p-0 shrink-0">
                    <div
                        className="flex items-center justify-between px-4 h-[60px] border-b"
                        style={{backgroundColor: colors?.primary || "#111827"}}>
                        <SheetTitle className="text-base font-bold tracking-wide text-white">
                            {storefront?.settings?.title || "Menu"}
                        </SheetTitle>
                        <button
                            onClick={closeMobileMenu}
                            className="p-1.5 text-white/70 hover:text-white transition-colors"
                            aria-label="Close menu">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </SheetHeader>

                <nav className="flex-1 overflow-y-auto divide-y divide-gray-100">
                    {menuItems
                        .slice(0, 7)
                        .map((item: MenuItemType, index: number) => {
                            const hasChildren =
                                item.items && item.items.length > 0;
                            const itemId = item.id || String(index);
                            const isExpanded = expandedItems.has(itemId);

                            return (
                                <div key={itemId}>
                                    {hasChildren ? (
                                        <>
                                            <button
                                                className="w-full flex items-center justify-between px-5 py-[15px] text-[14px] font-semibold text-gray-900 hover:bg-gray-50 active:bg-gray-100 transition-colors text-left"
                                                onClick={() =>
                                                    toggleMenuItem(itemId)
                                                }>
                                                <span>{item.label}</span>
                                                <ChevronRight
                                                    className="w-4 h-4 text-gray-400 transition-transform duration-200"
                                                    style={{
                                                        transform: isExpanded
                                                            ? "rotate(90deg)"
                                                            : "rotate(0deg)",
                                                    }}
                                                />
                                            </button>
                                            {isExpanded && (
                                                <div className="bg-gray-50 border-t border-gray-100">
                                                    {item.items!.map(
                                                        (sub, idx) => {
                                                            const subId =
                                                                sub.id ||
                                                                String(idx);
                                                            const nestedKey = `${itemId}-${subId}`;
                                                            const hasSubChildren =
                                                                sub.items &&
                                                                sub.items
                                                                    .length > 0;
                                                            const isSubExpanded =
                                                                expandedItems.has(
                                                                    nestedKey,
                                                                );

                                                            return (
                                                                <div
                                                                    key={subId}
                                                                    className="border-b border-gray-100 last:border-b-0">
                                                                    {hasSubChildren ? (
                                                                        <>
                                                                            <button
                                                                                className="w-full flex items-center justify-between pl-8 pr-5 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors text-left"
                                                                                onClick={() =>
                                                                                    toggleMenuItem(
                                                                                        nestedKey,
                                                                                    )
                                                                                }>
                                                                                <span>
                                                                                    {
                                                                                        sub.label
                                                                                    }
                                                                                </span>
                                                                                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                                                                            </button>
                                                                            {isSubExpanded && (
                                                                                <div className="bg-gray-100">
                                                                                    {sub.items!.map(
                                                                                        (
                                                                                            inner,
                                                                                            i,
                                                                                        ) => (
                                                                                            <NextLink
                                                                                                key={
                                                                                                    inner.id ||
                                                                                                    i
                                                                                                }
                                                                                                href={
                                                                                                    inner.url ||
                                                                                                    inner.href ||
                                                                                                    "#"
                                                                                                }
                                                                                                className="flex items-center gap-3 pl-12 pr-5 py-2.5 text-[12px] text-gray-600 hover:bg-gray-200 transition-colors border-b border-gray-200/60 last:border-b-0"
                                                                                                onClick={
                                                                                                    closeMobileMenu
                                                                                                }>
                                                                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
                                                                                                {
                                                                                                    inner.label
                                                                                                }
                                                                                            </NextLink>
                                                                                        ),
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </>
                                                                    ) : (
                                                                        <NextLink
                                                                            href={
                                                                                sub.url ||
                                                                                sub.href ||
                                                                                "#"
                                                                            }
                                                                            className="flex items-center pl-8 pr-5 py-3 text-[13px] text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
                                                                            onClick={
                                                                                closeMobileMenu
                                                                            }>
                                                                            <span>
                                                                                {
                                                                                    sub.label
                                                                                }
                                                                            </span>
                                                                        </NextLink>
                                                                    )}
                                                                </div>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <NextLink
                                            href={item.url || item.href || "#"}
                                            className="flex items-center px-5 py-[15px] text-[14px] font-semibold text-gray-900 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                                            onClick={closeMobileMenu}>
                                            <span>{item.label}</span>
                                        </NextLink>
                                    )}
                                </div>
                            );
                        })}
                    {menuItems.length > 7 && (
                        <div>
                            <button
                                className="w-full flex items-center justify-between px-5 py-[15px] text-[14px] font-semibold text-gray-900 hover:bg-gray-50 active:bg-gray-100 transition-colors text-left"
                                onClick={() => toggleMenuItem("more-items")}>
                                <span>More Options</span>
                                <ChevronRight
                                    className="w-4 h-4 text-gray-400 transition-transform duration-200"
                                    style={{
                                        transform: expandedItems.has(
                                            "more-items",
                                        )
                                            ? "rotate(90deg)"
                                            : "rotate(0deg)",
                                    }}
                                />
                            </button>
                            {expandedItems.has("more-items") && (
                                <div className="bg-gray-50 border-t border-gray-100">
                                    {menuItems
                                        .slice(7)
                                        .map(
                                            (
                                                item: MenuItemType,
                                                index: number,
                                            ) => {
                                                const hasChildren =
                                                    item.items &&
                                                    item.items.length > 0;
                                                const itemId = `more-${item.id || String(index)}`;
                                                const isExpanded =
                                                    expandedItems.has(itemId);

                                                return (
                                                    <div
                                                        key={itemId}
                                                        className="border-b border-gray-100 last:border-b-0">
                                                        {hasChildren ? (
                                                            <>
                                                                <button
                                                                    className="w-full flex items-center justify-between pl-8 pr-5 py-3 text-[13px] font-medium text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors text-left"
                                                                    onClick={() =>
                                                                        toggleMenuItem(
                                                                            itemId,
                                                                        )
                                                                    }>
                                                                    <span>
                                                                        {
                                                                            item.label
                                                                        }
                                                                    </span>
                                                                    <ChevronRight
                                                                        className="w-3.5 h-3.5 text-gray-400 transition-transform duration-200"
                                                                        style={{
                                                                            transform:
                                                                                isExpanded
                                                                                    ? "rotate(90deg)"
                                                                                    : "rotate(0deg)",
                                                                        }}
                                                                    />
                                                                </button>
                                                                {isExpanded && (
                                                                    <div className="bg-gray-100">
                                                                        {item.items!.map(
                                                                            (
                                                                                sub,
                                                                                idx,
                                                                            ) => (
                                                                                <NextLink
                                                                                    key={
                                                                                        sub.id ||
                                                                                        idx
                                                                                    }
                                                                                    href={
                                                                                        sub.url ||
                                                                                        sub.href ||
                                                                                        "#"
                                                                                    }
                                                                                    className="flex items-center gap-3 pl-12 pr-5 py-2.5 text-[12px] text-gray-600 hover:bg-gray-200 transition-colors border-b border-gray-200/60 last:border-b-0"
                                                                                    onClick={
                                                                                        closeMobileMenu
                                                                                    }>
                                                                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
                                                                                    {
                                                                                        sub.label
                                                                                    }
                                                                                </NextLink>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </>
                                                        ) : (
                                                            <NextLink
                                                                href={
                                                                    item.url ||
                                                                    item.href ||
                                                                    "#"
                                                                }
                                                                className="flex items-center pl-8 pr-5 py-3 text-[13px] text-gray-700 hover:bg-gray-100 active:bg-gray-200 transition-colors"
                                                                onClick={
                                                                    closeMobileMenu
                                                                }>
                                                                <span>
                                                                    {item.label}
                                                                </span>
                                                            </NextLink>
                                                        )}
                                                    </div>
                                                );
                                            },
                                        )}
                                </div>
                            )}
                        </div>
                    )}
                </nav>
            </SheetContent>
        </Sheet>
    );
};

// 7. MAIN HEADER EXPORT
interface HeaderProps {
    storefront: StorefrontData | null;
    onSearch?: (query: string) => Promise<any>;
}

export const Header: FC<HeaderProps> = ({storefront, onSearch}) => {
    const {
        cartCount,
        cart,
        removeFromCart,
        updateQuantity,
        cartTotal,
        isDrawerOpen,
        setIsDrawerOpen,
    } = useCart();

    const [mounted, setMounted] = useState<boolean>(false);
    const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [showResults, setShowResults] = useState<boolean>(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] =
        useState<boolean>(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
    const debouncedSearch = useDebounce<string>(searchQuery, 800);
    const searchContainerRef = useRef<HTMLDivElement>(null);
    const mobileSearchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    // Server-side search state
    const [serverSearchResults, setServerSearchResults] = useState<Product[]>([]);
    const [serverTotalResults, setServerTotalResults] = useState<number>(0);
    const [isServerSearching, setIsServerSearching] = useState<boolean>(false);

    // Fallback Client-side Search Query Hook
    const {data: searchData, isLoading: isClientSearching} = useGetProducts(
        1,
        12,
        debouncedSearch.length > 0 ? debouncedSearch : "",
        "",
        {
            enabled:
                debouncedSearch.length > 0 &&
                (isSearchOpen || isMobileSearchOpen) &&
                pathname !== "/search" &&
                !onSearch,
        },
    );

    const clientSearchResults: Product[] = searchData?.data || [];
    const clientTotalResults: number = searchData?.meta?.total || 0;

    const searchResults = onSearch ? serverSearchResults : clientSearchResults;
    const totalResults = onSearch ? serverTotalResults : clientTotalResults;
    const isSearching = onSearch ? isServerSearching : isClientSearching;

    useEffect(() => {
        setMounted(true);
        const query = searchParams.get("q") || "";
        if (query) {
            setSearchQuery(query);
            setIsSearchOpen(true);
        }
    }, []);

    // Sync input field value when URL query param changes (e.g. user goes back/forward)
    useEffect(() => {
        const query = searchParams.get("q") || "";
        if (query !== searchQuery) {
            setSearchQuery(query);
        }
    }, [searchParams]);

    // Sync debounced search to URL search params (?q=...) and trigger server-side/client search fetch
    useEffect(() => {
        if (!mounted) return;

        // 1. Sync query to current page URL params
        const params = new URLSearchParams(searchParams.toString());
        if (debouncedSearch.length > 0) {
            params.set("q", debouncedSearch);
        } else {
            params.delete("q");
        }
        router.replace(`?${params.toString()}`, {scroll: false});

        // 2. Fetch dropdown search results using server wrapper function
        if (debouncedSearch.length > 0) {
            if (onSearch) {
                setIsServerSearching(true);
                onSearch(debouncedSearch)
                    .then((res) => {
                        setServerSearchResults(res?.data || []);
                        setServerTotalResults(res?.meta?.total || 0);
                    })
                    .catch((err) => {
                        console.error("Server search failed:", err);
                    })
                    .finally(() => {
                        setIsServerSearching(false);
                    });
            }
        } else {
            setServerSearchResults([]);
            setServerTotalResults(0);
        }
    }, [debouncedSearch, pathname, router, searchParams, onSearch, mounted]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const clickedInsideDesktopSearch =
                searchContainerRef.current?.contains(target);
            const clickedInsideMobileSearch =
                mobileSearchRef.current?.contains(target);

            if (!clickedInsideDesktopSearch && !clickedInsideMobileSearch) {
                setIsSearchOpen(false);
                setShowResults(false);
                if (!isMobileSearchOpen) {
                    setSearchQuery("");
                }
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, [isMobileSearchOpen]);

    useEffect(() => {
        if (
            debouncedSearch.length > 0 &&
            (isSearchOpen || isMobileSearchOpen) &&
            pathname !== "/search"
        ) {
            setShowResults(true);
        } else {
            setShowResults(false);
        }
    }, [debouncedSearch, isSearchOpen, isMobileSearchOpen, pathname]);

    const handleSearchIconClick = () => {
        if (window.innerWidth < 768) {
            setIsMobileSearchOpen(true);
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        } else {
            setIsSearchOpen(!isSearchOpen);
            if (!isSearchOpen) {
                setTimeout(() => {
                    inputRef.current?.focus();
                }, 100);
            } else {
                setSearchQuery("");
                setShowResults(false);
            }
        }
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const clearSearch = () => {
        setSearchQuery("");
        setShowResults(false);
        inputRef.current?.focus();
    };

    const handleResultClick = () => {
        setTimeout(() => {
            setShowResults(false);
            setIsSearchOpen(false);
            setIsMobileSearchOpen(false);
            setSearchQuery("");
        }, 150);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
        setExpandedItems(new Set());
    };

    const toggleMenuItem = (id: string) => {
        setExpandedItems((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const finalTotal: number = Math.max(0, cartTotal || 0);
    const menuItems: MenuItemType[] = storefront?.header?.menu?.items || [];
    const headerSettings = storefront?.header?.settings;

    const settings = storefront?.settings;
    const colors = settings?.colors;
    const currencySymbol = settings?.currency_info?.currency_symbol || "৳";

    const headerClasses: string = `top-0 left-0 right-0 z-50 transition-all duration-300 ${headerSettings?.sticky ? "sticky-header" : ""}`;

    const renderDropdownItems = (items: MenuItemType[]): React.ReactNode => {
        return items.map((item, idx) => {
            const label = item.label;
            const href = item.url || item.href || "#";
            const subItems = item.items;

            if (subItems && subItems.length > 0) {
                return (
                    <DropdownMenuSub key={item.id || idx}>
                        <DropdownMenuSubTrigger
                            className="flex items-center justify-between gap-2 px-3 py-2 cursor-pointer outline-none
             hover:bg-black hover:text-white
             focus:bg-black focus:text-white
             data-[state=open]:bg-black data-[state=open]:text-white
             transition-colors">
                            <span className="text-[13px] font-medium">
                                {label}
                            </span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="min-w-[180px] p-1 ml-1">
                            {renderDropdownItems(subItems)}
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                );
            }

            return (
                <DropdownMenuItem key={item.id || idx} asChild>
                    <NextLink
                        href={href}
                        className="w-full text-[13px] px-3 py-2 cursor-pointer hover:bg-black hover:text-white transition-colors">
                        {label}
                    </NextLink>
                </DropdownMenuItem>
            );
        });
    };

    if (!mounted) {
        return <HeaderSkeleton />;
    }

    return (
        <header className={headerClasses}>
            <nav
                className="bg-white h-[70px] flex items-center"
                style={{
                    backgroundColor: colors?.background || "#ffffff",
                    borderBottomColor: colors?.secondary || "#e5e7eb",
                }}>
                <div className="container mx-auto px-4 flex items-center justify-between gap-4">
                    {/* LOGO SECTION */}
                    <NextLink
                        href="/"
                        className="flex items-center gap-2 flex-shrink-0">
                        {headerSettings?.logo ? (
                            <div className="h-10 w-[140px] flex items-center">
                                <Image
                                    src={headerSettings.logo}
                                    alt={storefront?.settings?.title || "Logo"}
                                    priority
                                    width={140}
                                    height={40}
                                    className="h-10 w-auto max-w-[140px] object-contain"
                                />
                            </div>
                        ) : (
                            <span
                                className="text-xl font-bold"
                                style={{color: colors?.primary}}>
                                {storefront?.settings?.title || "Store"}
                            </span>
                        )}
                    </NextLink>

                    {/* DESKTOP MENU */}
                    <DesktopMenu
                        menuItems={menuItems}
                        mounted={mounted}
                        renderDropdownItems={renderDropdownItems}
                    />

                    {/* RIGHT ICONS SECTION */}
                    <div className="flex items-center gap-2">
                        {/* DESKTOP SEARCH */}
                        <DesktopSearch
                            isSearchOpen={isSearchOpen}
                            searchContainerRef={searchContainerRef}
                            inputRef={inputRef}
                            searchQuery={searchQuery}
                            handleSearchChange={handleSearchChange}
                            clearSearch={clearSearch}
                            showResults={showResults}
                            debouncedSearch={debouncedSearch}
                            isSearching={isSearching}
                            searchResults={searchResults}
                            currencySymbol={currencySymbol}
                            colors={colors}
                            totalResults={totalResults}
                            handleResultClick={handleResultClick}
                            handleSearchIconClick={handleSearchIconClick}
                        />

                        {/* MOBILE SEARCH TRIGGER */}
                        <div className="md:hidden">
                            <Button
                                variant="link"
                                size="icon"
                                onClick={handleSearchIconClick}
                                style={{color: colors?.primary}}>
                                <Search className="w-5 h-5" />
                            </Button>
                        </div>

                        {/* CART DRAWER */}
                        <CartDrawer
                            isDrawerOpen={isDrawerOpen}
                            setIsDrawerOpen={setIsDrawerOpen}
                            colors={colors}
                            cartCount={cartCount}
                            cart={cart}
                            removeFromCart={removeFromCart}
                            updateQuantity={updateQuantity}
                            currencySymbol={currencySymbol}
                            finalTotal={finalTotal}
                        />

                        {/* MOBILE MENU DRAWER */}
                        <MobileMenu
                            isMobileMenuOpen={isMobileMenuOpen}
                            setIsMobileMenuOpen={setIsMobileMenuOpen}
                            colors={colors}
                            storefront={storefront}
                            menuItems={menuItems}
                            expandedItems={expandedItems}
                            toggleMenuItem={toggleMenuItem}
                            closeMobileMenu={closeMobileMenu}
                        />
                    </div>
                </div>
            </nav>

            {/* MOBILE SEARCH SHEET OVERLAY */}
            <MobileSearch
                isMobileSearchOpen={isMobileSearchOpen}
                setIsMobileSearchOpen={setIsMobileSearchOpen}
                mobileSearchRef={mobileSearchRef}
                inputRef={inputRef}
                searchQuery={searchQuery}
                handleSearchChange={handleSearchChange}
                clearSearch={clearSearch}
                showResults={showResults}
                debouncedSearch={debouncedSearch}
                isSearching={isSearching}
                searchResults={searchResults}
                currencySymbol={currencySymbol}
                handleResultClick={handleResultClick}
            />

            <style jsx>{`
                .sticky-header {
                    position: sticky;
                    top: 0;
                    z-index: 50;
                }
            `}</style>
        </header>
    );
};
