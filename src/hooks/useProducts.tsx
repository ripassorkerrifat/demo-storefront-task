import {
    getProducts,
} from "@/actions/product.actions";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";
import {buildGetNextPageParam} from "@/lib/queryUtils";
import {DEFAULT_PAGE_SIZE} from "@/core/constants";

export const useGetProducts = (
    page = 1,
    perPage = 10,
    search = "",
    sort_by = "",
    options = {},
) => {
    return useQuery({
        queryKey: ["products", page, perPage, search, sort_by],
        queryFn: () => getProducts({page, perPage, search, sortBy: sort_by}),
        ...options,
    });
};

export const useInfiniteProducts = (
    perPage = DEFAULT_PAGE_SIZE,
    search = "",
    sort_by = "",
    options = {},
) => {
    return useInfiniteQuery({
        queryKey: ["products", "infinite", perPage, search, sort_by],
        queryFn: ({pageParam = 1}) =>
            getProducts({
                page: pageParam as number,
                perPage,
                search,
                sortBy: sort_by,
            }),
        getNextPageParam: buildGetNextPageParam(perPage),
        initialPageParam: 1,
        ...options,
    });
};
