"use client";

import React, { useState, useRef, useEffect, FC } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/input';
import NextLink from 'next/link';
import Image from 'next/image';
import { useGetProducts } from '@/hooks/useProducts';

interface SearchBarProps {
    colors?: {
        primary?: string;
        secondary?: string;
        background?: string;
        text?: string;
    };
    currencySymbol?: string;
    onClose?: () => void;
    isMobile?: boolean;
}

export interface Product {
    id: string;
    name: string;
    price: number;
    image?: string;
    slug?: string;
    skuId?: string;
    description?: string;
    variations?: Record<string, string>;
    stock?: number;
    category?: string;
}

export const SearchBar: FC<SearchBarProps> = ({
    colors = {},
    currencySymbol = '৳',
    onClose,
    isMobile = false
}) => {
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [showResults, setShowResults] = useState<boolean>(false);
    const debouncedSearch = useDebounce<string>(searchQuery, 500);
    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const { data, isLoading, error } = useGetProducts(
        1,
        12,
        debouncedSearch,
        '',
        {
            enabled: debouncedSearch.length > 0
        }
    );

    const searchResults: Product[] = data?.data || [];
    const totalResults: number = data?.meta?.total || 0;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (debouncedSearch.length > 0) {
            setShowResults(true);
        } else {
            setShowResults(false);
        }
    }, [debouncedSearch]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(e.target.value);
    };

    const clearSearch = () => {
        setSearchQuery('');
        setShowResults(false);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    const handleResultClick = () => {
        setShowResults(false);
        setSearchQuery('');
        if (onClose) onClose();
    };

    return (
        <div ref={searchRef} className={`relative ${isMobile ? 'w-full' : 'w-80'}`}>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                    ref={inputRef}
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => debouncedSearch && setShowResults(true)}
                    className="pl-10 pr-10 py-2 w-full"
                    style={{
                        borderColor: colors?.secondary || '#e5e7eb'
                    }}
                />
                {searchQuery && (
                    <button
                        onClick={clearSearch}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2"
                        type="button"
                    >
                        <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    </button>
                )}
            </div>

            {/* Search Results Dropdown */}
            {showResults && debouncedSearch && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-md shadow-lg z-50 max-h-96 overflow-y-auto">
                    {isLoading ? (
                        <div className="p-4 text-center">
                            <Loader2 className="w-5 h-5 animate-spin mx-auto text-gray-400" />
                            <p className="text-sm text-gray-500 mt-2">Searching...</p>
                        </div>
                    ) : error ? (
                        <div className="p-4 text-center">
                            <p className="text-sm text-red-500">Error searching products</p>
                        </div>
                    ) : searchResults.length > 0 ? (
                        <>
                            {searchResults.map((product) => (
                                <NextLink
                                    key={product?.slug}
                                    href={`/products/${product.slug}`}
                                    className="block p-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                                    onClick={handleResultClick}
                                >
                                    <div className="flex items-center gap-3">
                                        {product.image && (
                                            <div className="relative w-12 h-12 flex-shrink-0">
                                                <Image
                                                    src={product.image}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover rounded-md"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-grow min-w-0">
                                            <h4 className="font-medium text-sm truncate">{product.name}</h4>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {currencySymbol}{product.price?.toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </NextLink>
                            ))}
                            <NextLink
                                href={`/search?q=${encodeURIComponent(debouncedSearch)}`}
                                className="block p-3 text-center text-sm font-medium hover:bg-gray-50 transition-colors"
                                style={{ color: colors?.primary || '#000000' }}
                                onClick={handleResultClick}
                            >
                                View all {totalResults} results
                            </NextLink>
                        </>
                    ) : (
                        <div className="p-4 text-center">
                            <p className="text-sm text-gray-500">
                                No products found for "{debouncedSearch}"
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};