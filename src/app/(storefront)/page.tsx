import {Suspense} from "react";
import {StorefrontWrapper} from "@/components/home/StorefrontWrapper";
import {getStorefrontHome} from "@/actions/settings";
import {getFeaturedProducts} from "@/actions/products";

export default async function Home() {
    const [storefrontHomeData, featuredProducts] = await Promise.all([
        getStorefrontHome(),
        getFeaturedProducts(),
    ]);

    return (
        <main className="flex-grow">
            <Suspense
                fallback={
                    <div className="py-20 text-center">
                        Loading storefront...
                    </div>
                }>
                <StorefrontWrapper
                    storefrontHomeData={storefrontHomeData}
                    featuredProducts={featuredProducts || undefined}
                />
            </Suspense>
        </main>
    );
}
