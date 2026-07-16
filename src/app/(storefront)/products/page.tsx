import AllProductsClient from "./AllProductsClient";
import {getProducts} from "@/actions/product.actions";
import {DEFAULT_PAGE_SIZE} from "@/core/constants";

interface PageProps {
    searchParams: Promise<{
        category?: string;
        sort?: string;
        limit?: string;
    }>;
}

export default async function ProductsPage({searchParams}: PageProps) {
    const resolvedParams = await searchParams;
    const category = resolvedParams.category || "";
    const sort = resolvedParams.sort || "latest";
    const limit = resolvedParams.limit ? parseInt(resolvedParams.limit) : 0;

    const pageSize = limit > 0 ? limit : DEFAULT_PAGE_SIZE;

    // Fetch initial product page server-side
    const initialProductsData = await getProducts({
        page: 1,
        perPage: pageSize,
        search: category,
        sortBy: sort,
    });

    return (
        <AllProductsClient
            initialProductsData={initialProductsData}
            categoryFilter={category}
            initialSort={sort}
            limit={limit}
        />
    );
}
