import {getStorefrontSettings} from "@/actions/storefront.actions";
import {MetadataRoute} from "next";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
    const storefront = await getStorefrontSettings();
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
