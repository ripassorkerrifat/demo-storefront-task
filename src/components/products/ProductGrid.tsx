"use client";

import React, { useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductCard } from "./ProductCard";
import { useGetFeaturedProducts } from "@/hooks/useProducts";
import { Product } from "@/types/product";
import { resolveProductInStock } from "@/lib/productStock";

interface ProductGridProps {
  title?: string;
  limit?: number | null;
  orderBy?: string;
}

const getDisplayPrice = (product: Product): number => {
  if (product?.product_type === "variable" && product?.price_range) {
    return product?.price_range.min;
  }
  return product?.price;
};

const isProductInStock = (product: Product): boolean => {
  return resolveProductInStock(product as any);
};

export function ProductGrid({
  title,
  limit = null,
  orderBy = "",
}: ProductGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFilter = searchParams.get("category");

  const { data, isLoading, error } = useGetFeaturedProducts();

  const allProducts = useMemo(() => {
    if (!data) return [];

    let products: Product[] = [];

    if (Array.isArray((data as any)?.pages)) {
      products = (data as any).pages.flatMap(
        (page: any) => page?.data ?? []
      );
    }

    else if (Array.isArray((data as any)?.data)) {
      products = (data as any).data;
    }

    else if (Array.isArray(data)) {
      products = data;
    }

    if (!Array.isArray(products)) return [];

    const unique: Product[] = [];
    const seen = new Set();

    for (const p of products) {
      if (!seen.has(p?.id)) {
        seen.add(p?.id);
        unique.push(p);
      }
    }

    if (orderBy === "oldest") {
      return unique.sort((a, b) => {
        const dateA = a?.created_at
          ? new Date(a.created_at).getTime()
          : 0;
        const dateB = b?.created_at
          ? new Date(b.created_at).getTime()
          : 0;
        return dateA - dateB;
      });
    }

    return unique;
  }, [data, orderBy]);

  const displayedProducts = useMemo(() => {
    if (!limit) return allProducts;
    return allProducts.slice(0, limit);
  }, [allProducts, limit]);

  const mappedProducts = useMemo(() => {
    return displayedProducts.map((product) => ({
      id: product?.id,
      name: product?.name,
      slug: product?.slug,
      price: getDisplayPrice(product),
      image_thumbnail: product?.image_thumbnail ?? product?.image ?? "",
      image: product?.image ?? product?.image_thumbnail ?? "",
      description:
        product?.short_description || product?.description || "",
      productType: product?.product_type,
      discount_price: (product as any)?.discount_price ?? null,
      priceRange: product?.price_range,
      discount_price_range: (product as any)?.discount_price_range ?? null,
      skus: product?.skus,
      inStock: isProductInStock(product),
      allowOutOfStockOrders: product?.allow_out_of_stock_orders,
    }));
  }, [displayedProducts]);

  const filteredProducts = useMemo(() => {
    if (!categoryFilter) return mappedProducts;

    return mappedProducts.filter((p) =>
      p.name.toLowerCase().includes(categoryFilter.toLowerCase())
    );
  }, [mappedProducts, categoryFilter]);

  const displayTitle =
    title ||
    (categoryFilter
      ? categoryFilter
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
      : "ALL PRODUCTS");

  if (isLoading) {
    return (
      <section className="bg-[#F8F8F8] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black"></div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-[#F8F8F8] min-h-screen flex flex-col items-center justify-center">
        <p className="text-red-500 text-xl">Error loading products</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-black text-white px-6 py-2 rounded-full"
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="bg-[#F8F8F8]">
      <div className="container mx-auto px-4 md:pt-11 pt-6">
        <h2 className="text-[24px] font-bold text-center uppercase">
          {displayTitle}
        </h2>
      </div>

      <div className="container mx-auto px-4 py-8">
        {filteredProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product as any} />
              ))}
            </div>
            
          </>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500">No products found</p>
          </div>
        )}
      </div>
    </section>
  );
}