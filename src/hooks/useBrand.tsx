import {getBrands} from "@/apis/brandApi";
import {buildGetNextPageParam} from "@/lib/queryUtils";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";

type BrandQueryParams = {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
};

export const useGetBrands = (params: BrandQueryParams, options = {}) => {
    return useQuery({
        queryKey: ["brands", params],
        queryFn: () => getBrands(params),
        ...options,
    });
};

export const useInfiniteBrands = (
    params: Omit<BrandQueryParams, "page">,
    options = {},
) => {
    const perPage = params.per_page ?? 12;

    return useInfiniteQuery({
        queryKey: ["brands", "infinite", params],
        queryFn: ({pageParam = 1}) =>
            getBrands({...params, page: pageParam as number}),
        getNextPageParam: buildGetNextPageParam(perPage),
        initialPageParam: 1,
        ...options,
    });
};