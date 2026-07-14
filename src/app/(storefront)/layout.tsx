import Header from "@/components/layout/HeaderWrapper";
import {Footer} from "@/components/layout/Footer";
import {getStorefrontSettings} from "@/actions/settings";

export default async function StorefrontLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const storefront = await getStorefrontSettings();

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            {children}
            <Footer storefront={storefront} />
        </div>
    );
}
