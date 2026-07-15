import ProductPageClient from "./ProductPageClient";
import {headers} from "next/headers";
import {getStoreFrontSSR} from "@/apis/storefrontApi";
import {getProductDetailsTitle} from "@/apis/productsApi";
import {
    getProductDetails,
    getRelatedProducts,
    getStorefrontProductPage,
} from "@/actions/products";
import {stripHtmlAndLimit} from "@/lib/utils";

export async function generateMetadata({params}: any) {
    const {id} = await params;

    const headersList = await headers();
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const host = headersList.get("host");

    const fullUrl = `${protocol}://${host}/products/${id}`;
    const store = await getStoreFrontSSR(fullUrl);
    const product = await getProductDetailsTitle(fullUrl, id);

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

    const [productData, relatedProductsData, storefrontProductData] =
        await Promise.all([
            getProductDetails(id),
            getRelatedProducts(id),
            getStorefrontProductPage(),
        ]);

    return (
        <ProductPageClient
            initialProduct={productData || undefined}
            initialRelatedProducts={relatedProductsData || undefined}
            initialStorefrontProduct={storefrontProductData || undefined}
        />
    );
}
