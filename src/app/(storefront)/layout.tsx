import Header from "@/components/layout/HeaderWrapper";
import {Footer} from "@/components/layout/Footer";
import {getStorefrontSettings} from "@/actions/storefront.actions";
import {Suspense} from "react";

export default async function StorefrontLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const storefront = await getStorefrontSettings();

    return (
        <div className="min-h-screen flex flex-col">
            <Suspense fallback={<div className="h-[70px] bg-white border-b border-gray-100" />}>
                <Header />
            </Suspense>
            {children}
            <Footer storefront={storefront} />
        </div>
    );
}
