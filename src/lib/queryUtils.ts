/**
 * Shared pagination utility for TanStack Query infinite queries.
 * Handles both meta-based and length-based pagination fallback.
 */
export const buildGetNextPageParam =
    (perPage: number) => (lastPage: any, allPages: any[]) => {
        const currentPage = lastPage?.meta?.current_page;
        const lastPageNumber = lastPage?.meta?.last_page;

        if (typeof currentPage === "number") {
            if (typeof lastPageNumber === "number") {
                return currentPage < lastPageNumber
                    ? currentPage + 1
                    : undefined;
            }
            return (lastPage?.data?.length ?? 0) < perPage
                ? undefined
                : currentPage + 1;
        }

        // Fallback: if no meta current_page, use data length vs perPage
        return (lastPage?.data?.length ?? 0) < perPage
            ? undefined
            : allPages.length + 1;
    };
