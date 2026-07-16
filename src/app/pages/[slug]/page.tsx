import {getStorefrontSettings} from "@/actions/storefront.actions";
import DynamicPageClient from "./DynamicPageClient";
import HeaderWrapper from "@/components/layout/HeaderWrapper";

/**
 * Server Component — fetches storefront settings on the server
 * and passes them down to the client component.
 * This eliminates the client-side /storefront API call.
 */
export default async function DynamicPage() {
    const storefront = await getStorefrontSettings();

    return (
        <DynamicPageClient storefront={storefront} header={<HeaderWrapper />} />
    );
}
