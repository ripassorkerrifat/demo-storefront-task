import { pageDetails } from "@/apis/pageApi"
import { useQuery } from "@tanstack/react-query"


export const usePageDetails = (slug: string, options = {}) => {
    return useQuery({
        queryKey: ["pageDetails", slug],
        queryFn: () => pageDetails(slug),
        ...options
    })
}
