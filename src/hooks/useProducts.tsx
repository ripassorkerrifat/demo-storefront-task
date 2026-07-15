import {
    getFeaturedProducts,
    getProductDetails,
    getProducts,
    getRelatedProducts,
} from "@/actions/products";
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

export const useGetFeaturedProducts = (options = {}) => {
    return useQuery({
        queryKey: ["featuredProducts"],
        queryFn: () => getFeaturedProducts(),
        ...options,
    });
};

export const useGetProductDetails = (id: string, options = {}) => {
    return useQuery({
        queryKey: ["productDetails", id],
        queryFn: () => getProductDetails(id),
        ...options,
    });
};

export const useGetRelatedProducts = (id: string, options = {}) => {
    return useQuery({
        queryKey: ["relatedProducts", id],
        queryFn: () => getRelatedProducts(id),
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
