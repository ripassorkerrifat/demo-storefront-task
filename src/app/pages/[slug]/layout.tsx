import type {Metadata} from "next";
import {headers} from "next/headers";
import {getStorefrontSettings} from "@/actions/storefront.actions";
import {getPageDetails} from "@/actions/page.actions";
import {stripHtmlAndLimit} from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type LayoutProps = {
    children: React.ReactNode;
    params: Promise<{slug: string}>;
};

export async function generateMetadata({
    params,
}: LayoutProps): Promise<Metadata> {
    const {slug} = await params;

    const headersList = await headers();
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const host = headersList.get("host");
    const fullUrl = `${protocol}://${host}`;

    const [storefront, pageData] = await Promise.all([
        getStorefrontSettings(),
        getPageDetails(slug),
    ]);

    const hasSeoOverride = Boolean(
        pageData?.seo_title || pageData?.seo_description || pageData?.image_url,
    );

    // If this page has no SEO overrides, keep the parent (root layout) metadata unchanged.
    if (!hasSeoOverride) {
        return {};
    }

    const defaultTitle =
        `${storefront?.settings?.title || ""}${storefront?.settings?.tag_line != null ? ` - ${storefront?.settings?.tag_line}` : ""}`.trim();
    const defaultDescription = stripHtmlAndLimit(
        storefront?.settings?.description,
        150,
    );
    const pageTitle = pageData?.seo_title || defaultTitle;
    const pageDescription = pageData?.seo_description
        ? stripHtmlAndLimit(pageData.seo_description, 150)
        : defaultDescription;
    const pageImage =
        pageData?.image_url || storefront?.settings?.social_logo || "";
    const pageUrl = `${fullUrl}/pages/${slug}`;

    return {
        title: pageTitle,
        description: pageDescription,
        openGraph: {
            title: pageTitle,
            description: pageDescription,
            url: pageUrl,
            images: pageImage ? [{url: pageImage}] : [],
            type: "website",
        },
    };
}

export default function DynamicPageLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
