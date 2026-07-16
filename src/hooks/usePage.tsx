import {getPageDetails} from "@/actions/page.actions";
import {useQuery} from "@tanstack/react-query";

export const usePageDetails = (slug: string, options = {}) => {
    return useQuery({
        queryKey: ["pageDetails", slug],
        queryFn: () => getPageDetails(slug),
        ...options,
    });
};
