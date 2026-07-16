import {SearchResultsClient} from "./SearchResultsClient";
import {getProducts} from "@/actions/product.actions";

interface PageProps {
    searchParams: Promise<{
        q?: string;
        page?: string;
    }>;
}

export default async function SearchPage({ searchParams }: PageProps) {
    const resolvedParams = await searchParams;
    const query = resolvedParams.q || "";
    const pageString = resolvedParams.page || "1";
    const page = parseInt(pageString) || 1;

    let initialSearchData = null;
    if (query) {
        initialSearchData = await getProducts({page, perPage: 12, search: query, sortBy: ""});
    }

    return (
        <SearchResultsClient
            initialSearchData={initialSearchData}
            query={query}
            initialPage={page}
        />
    );
}