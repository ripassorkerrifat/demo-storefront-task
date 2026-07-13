import { getBrands } from "@/apis/brandApi";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query"


type BrandQueryParams = {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
};

export const useGetBrands = (params: BrandQueryParams, options = {}
) => {
    return useQuery({
        queryKey: ["brands", params],
        queryFn: () => getBrands(params),
        ...options,
    });
};

export const useInfiniteBrands = (
    params: Omit<BrandQueryParams, "page">,
    options = {}
) => {
    const perPage = params.per_page ?? 12;

    return useInfiniteQuery({
        queryKey: ["brands", "infinite", params],
        queryFn: ({ pageParam = 1 }) =>
            getBrands({ ...params, page: pageParam as number }),
        getNextPageParam: (lastPage, allPages) => {
            const currentPage = lastPage?.meta?.current_page;
            const lastPageNumber = lastPage?.meta?.last_page;

            if (typeof currentPage === "number" && typeof lastPageNumber === "number") {
                return currentPage < lastPageNumber ? currentPage + 1 : undefined;
            }

            const lastPageDataLength = lastPage?.data?.length ?? 0;
            if (lastPageDataLength < perPage) {
                return undefined;
            }

            return allPages.length + 1;
        },
        initialPageParam: 1,
        ...options,
    });
};