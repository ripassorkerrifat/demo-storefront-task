import { getStoreFrontSSR } from "@/apis/storefrontApi";
import { MetadataRoute } from "next";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {

   const headersList = await headers();
    const protocol = headersList.get("x-forwarded-proto") || "http";
    const host = headersList.get("host");
  
    const fullUrl = `${protocol}://${host}`;
  
  const storefront = await getStoreFrontSSR(fullUrl);

  const isVisible = storefront?.settings?.search_engine_visibility;

  return isVisible
    ? {
        rules: {
          userAgent: "*",
          allow: "/",
        },
      }
    : {
        rules: {
          userAgent: "*",
          disallow: "/",
        },
      };
}