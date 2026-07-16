type StockSource = {
  allow_out_of_stock_orders?: boolean | null;
  total_stock_quantity?: number | string | null;
};

type StockSku = StockSource & {
  id?: string | null;
  parent_id?: string | null;
};

type ParentStock = StockSource & {
  skus?: StockSku[] | null;
};

export type ProductStockInput = StockSource & {
  product_type?: "single" | "variable" | null;
  parent?: ParentStock | null;
  skus?: StockSku[] | null;
};

const toNumber = (value: number | string | null | undefined): number => {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const isSourceInStock = (source: StockSource | null | undefined): boolean => {
  if (!source) return false;
  return source.allow_out_of_stock_orders === true || toNumber(source.total_stock_quantity) > 0;
};

export const resolveProductInStock = (product: ProductStockInput | null | undefined): boolean => {
  if (!product) return false;

  const productType = product.product_type;
  const hasParent = product.parent != null;

  if (productType === "single") {
    return hasParent ? isSourceInStock(product.parent) : isSourceInStock(product);
  }

  if (productType === "variable") {
    if (!hasParent) {
      return product.skus?.some((sku) => isSourceInStock(sku)) ?? false;
    }

    const parentSkus = product.parent?.skus ?? [];
    const childSkus = product.skus ?? [];

    if (parentSkus.length === 0 || childSkus.length === 0) {
      return false;
    }

    const parentSkuMap = new Map(
      parentSkus
        .filter((sku) => Boolean(sku?.id))
        .map((sku) => [String(sku.id), sku])
    );

    return childSkus.some((childSku) => {
      const parentId = childSku?.parent_id;
      if (!parentId) return false;
      const matchedParentSku = parentSkuMap.get(String(parentId));
      return isSourceInStock(matchedParentSku);
    });
  }

  return isSourceInStock(product);
};

export interface PriceDisplayInput {
    product_type?: "single" | "variable" | string | null;
    price?: number | string | null;
    price_range?: {
        min: number | string;
        max?: number | string;
    } | null;
}

export const getDisplayPrice = (product: PriceDisplayInput | null | undefined): number => {
    if (!product) return 0;
    if (product.product_type === "variable" && product.price_range) {
        return Number(product.price_range.min) || 0;
    }
    return Number(product.price) || 0;
};