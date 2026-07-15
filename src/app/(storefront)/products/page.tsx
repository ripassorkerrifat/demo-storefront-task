import AllProductsClient from "./AllProductsClient";
import { getProductsServerAction } from "@/actions/products";

interface PageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    limit?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const category = resolvedParams.category || "";
  const sort = resolvedParams.sort || "latest";
  const limit = resolvedParams.limit ? parseInt(resolvedParams.limit) : 0;

  const pageSize = limit > 0 ? limit : 6;

  // Fetch initial product page server-side
  const initialProductsData = await getProductsServerAction(1, pageSize, category, sort);

  return (
    <AllProductsClient
      initialProductsData={initialProductsData}
      categoryFilter={category}
      initialSort={sort}
      limit={limit}
    />
  );
}