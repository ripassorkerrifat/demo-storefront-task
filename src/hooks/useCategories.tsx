import {getCategories} from "@/apis/categoriesApi";
import {buildGetNextPageParam} from "@/lib/queryUtils";
import {useInfiniteQuery, useQuery} from "@tanstack/react-query";

type CategoryQueryParams = {
    slug: string;
    page?: number;
    search?: string;
    per_page?: number;
    sort_by?: string;
};

export const useGetCategories = (
    params: CategoryQueryParams,
    options = {},
) => {
    return useQuery({
        queryKey: ["categories", params],
        queryFn: () => getCategories(params),
        ...options,
    });
};

export const useInfiniteCategories = (
    params: Omit<CategoryQueryParams, "page">,
    options = {},
) => {
    const perPage = params.per_page ?? 12;

    return useInfiniteQuery({
        queryKey: ["categories", "infinite", params],
        queryFn: ({pageParam = 1}) =>
            getCategories({...params, page: pageParam as number}),
        getNextPageParam: buildGetNextPageParam(perPage),
        initialPageParam: 1,
        ...options,
    });
};