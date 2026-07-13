import { getCategories } from "@/apis/categoriesApi"
import { useInfiniteQuery, useQuery } from "@tanstack/react-query"


type CategoryQueryParams = {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
};

export const useGetCategories = (params: CategoryQueryParams, options = {}
) => {
    return useQuery({
        queryKey: ["categories", params],
        queryFn: () => getCategories(params),
        ...options,
    });
};

export const useInfiniteCategories = (
    params: Omit<CategoryQueryParams, "page">,
    options = {}
) => {
    const perPage = params.per_page ?? 12;

    return useInfiniteQuery({
        queryKey: ["categories", "infinite", params],
        queryFn: ({ pageParam = 1 }) =>
            getCategories({ ...params, page: pageParam as number }),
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