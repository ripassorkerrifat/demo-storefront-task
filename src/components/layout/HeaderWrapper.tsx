import {getStorefrontSettings} from "@/actions/storefront.actions";
import {Header} from "@/components/layout/Header";
import {searchProducts} from "@/actions/product.actions";

/**
 * HeaderWrapper — Server Component
 *
 * Fetches storefront settings on the server side and passes them
 * as a prop to the client-side <Header /> component.
 *
 * It also defines and passes a server search function (Server Action)
 * to perform product searches on the server.
 */
export default async function HeaderWrapper() {
    const storefront = await getStorefrontSettings();

    const handleSearch = async (query: string) => {
        "use server";
        return await searchProducts(query);
    };

    return <Header storefront={storefront} onSearch={handleSearch} />;
}
