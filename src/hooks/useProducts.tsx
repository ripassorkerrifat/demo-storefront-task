import { getProducts, getProductDetails, getRelatedProducts, getFeaturedProducts } from '../apis/productsApi'
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

export const useGetProducts = (page = 1, perPage = 10, search = '', sort_by = '', options = {}) => {
  return useQuery({
    queryKey: ["products", page, perPage, search, sort_by],
    queryFn: () => getProducts(page, perPage, search, sort_by),
    ...options
  })
}

export const useGetFeaturedProducts = (options = {}) => {
  return useQuery({
    queryKey: ["featuredProducts"],
    queryFn: () => getFeaturedProducts(),
    ...options
  })
}

export const useGetProductDetails = (id: string, options = {}) => {
  return useQuery({
    queryKey: ["productDetails", id],
    queryFn: () => getProductDetails(id),
    ...options
  })
}

export const useGetRelatedProducts = (id: string, options = {}) => {
  return useQuery({
    queryKey: ["relatedProducts", id],
    queryFn: () => getRelatedProducts(id),
    ...options
  })
}


export const useInfiniteProducts = (perPage = 12, search = '', sort_by = '', options = {}) => {
  return useInfiniteQuery({
    queryKey: ['products', 'infinite', perPage, search, sort_by],
    queryFn: ({ pageParam = 1 }) =>
      getProducts(pageParam, perPage, search, sort_by),
    getNextPageParam: (lastPage) => {
      if (lastPage?.meta?.current_page) {
        return lastPage.meta.current_page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    ...options,
  });
};