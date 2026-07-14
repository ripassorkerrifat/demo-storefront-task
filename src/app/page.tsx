import {Suspense} from "react";
import {Header} from "@/components/layout/Header";
import {Footer} from "@/components/layout/Footer";
import {StorefrontWrapper} from "@/components/home/StorefrontWrapper";
import {getStorefrontHome} from "@/actions/settings";
import {getFeaturedProducts} from "@/actions/products";

export default async function Home() {
    const [storefrontHomeData, featuredProducts] = await Promise.all([
        getStorefrontHome(),
        getFeaturedProducts(),
    ]);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            <main className="flex-grow">
                <Suspense
                    fallback={
                        <div className="py-20 text-center">
                            Loading storefront...
                        </div>
                    }>
                    <StorefrontWrapper
                        storefrontHomeData={storefrontHomeData}
                        featuredProducts={featuredProducts}
                    />
                </Suspense>
            </main>

            <Footer />
        </div>
    );
}
