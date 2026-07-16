import {Suspense} from "react";
import {StorefrontWrapper} from "@/components/home/StorefrontWrapper";
import {getStorefrontHome} from "@/actions/storefront.actions";
import {getFeaturedProducts} from "@/actions/product.actions";

import StorefrontLoading from "./loading";

export default async function Home() {
    const [storefrontHomeData, featuredProducts] = await Promise.all([
        getStorefrontHome(),
        getFeaturedProducts(),
    ]);

    return (
        <main className="flex-grow">
            <Suspense fallback={<StorefrontLoading />}>
                <StorefrontWrapper
                    storefrontHomeData={storefrontHomeData}
                    featuredProducts={featuredProducts || undefined}
                />
            </Suspense>
        </main>
    );
}
