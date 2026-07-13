import { useSearchParams, useRouter } from "next/navigation";


type QueryParams = Record<string, string | number | boolean>;
type UpdateParams = (newParams: QueryParams) => void;
type ClearParams = (keys?: string[] | 'all') => void;

export const useQueryParams = () => {
    const searchParams = useSearchParams();
    const router = useRouter();

    const getParam = (key: string, defaultValue: string): string => {
        const value = searchParams.get(key);
        return value !== null ? value : defaultValue;
    };

    const updateParams: UpdateParams = (newParams) => {
        const currentParams: QueryParams = Object.fromEntries(searchParams);

        const updatedParams = { ...currentParams, ...newParams };

        const filteredParams = Object.entries(updatedParams).reduce<QueryParams>(
            (acc, [key, value]) => {
                if (value !== '' && value !== null && value !== undefined) {
                    acc[key] = value;
                }
                return acc;
            },
            {}
        );

        const queryString = new URLSearchParams(filteredParams as Record<string, string>).toString();
        router.push(`?${queryString}`);
    };

    const clearParams: ClearParams = (keys = 'all') => {
        if (keys === 'all') {
            // Clear all params
            router.push('?');
        } else if (Array.isArray(keys) && keys.length > 0) {
            // Clear specific keys
            const currentParams = Object.fromEntries(searchParams);
            const filteredParams = Object.entries(currentParams).reduce<QueryParams>(
                (acc, [key, value]) => {
                    if (!keys.includes(key)) {
                        acc[key] = value;
                    }
                    return acc;
                },
                {}
            );
            const queryString = new URLSearchParams(filteredParams as Record<string, string>).toString();
            router.push(`?${queryString}`);
        }
        // If keys is empty array, do nothing
    };

    const hasParams = (): boolean => {
        return searchParams.toString().length > 0;
    };

    const getAllParams = (): Record<string, string> => {
        return Object.fromEntries(searchParams);
    };

    return {
        getParam,
        updateParams,
        clearParams,
        hasParams,
        getAllParams,
        currentParams: Object.fromEntries(searchParams)
    };
};