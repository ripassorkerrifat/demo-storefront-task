import ProductPageClient from "./ProductPageClient";
import {headers} from "next/headers";
import {getStorefrontSettings} from "@/actions/storefront.actions";
import {
    getProductDetails,
    getRelatedProducts,
    getStorefrontProductPage,
} from "@/actions/product.actions";
import {stripHtmlAndLimit} from "@/lib/utils";

export async function generateMetadata({params}: any) {
    const {id} = await params;

    const headersList = await headers();
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const host = headersList.get("host");

    const fullUrl = `${protocol}://${host}/products/${id}`;
    const store = await getStorefrontSettings();
    const product = await getProductDetails(id);

    return {
        title:
            product?.name && store?.settings?.title
                ? `${product?.name} - ${store?.settings?.title}`
                : store?.settings?.title,

        description: stripHtmlAndLimit(
            product?.short_description || product?.description,
            150,
        ),

        openGraph: {
            title: product?.name || "",
            description: stripHtmlAndLimit(
                product?.short_description || product?.description,
                150,
            ),
            url: fullUrl,
            images: [
                {
                    url: product?.image,
                },
            ],
            type: "website",
        },
    };
}

interface PageProps {
    params: Promise<{id: string}>;
}

export default async function Page({params}: PageProps) {
    const {id} = await params;

    // Start fetching related products in the background
    const relatedProductsPromise = getRelatedProducts(id);

    const [productData, storefrontProductData] = await Promise.all([
        getProductDetails(id),
        getStorefrontProductPage(),
    ]);

    return (
        <ProductPageClient
            product={productData || undefined}
            storefrontProduct={storefrontProductData || undefined}
            relatedProductsPromise={relatedProductsPromise}
        />
    );
}
