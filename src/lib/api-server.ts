
export const getProductDetailsServer = async (id: string) => {
  try {
    const domain = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;

    const res = await fetch(
      `https://admin.stepupdesign.site/v1/storefront/products/${id}`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "x-domain": domain,
        },
      }
    );

    if (!res.ok) {
      console.log("Fetch failed:", res.status);
      return null;
    }

    const data = await res.json();

    return data?.result || null;
  } catch (error) {
    console.log("ERROR:", error);
    return null;
  }
};

export const getStore = async () => {
  try {
    const domain = `https://${process.env.NEXT_PUBLIC_SLUG}.boneek.site`;

    const res = await fetch(
      `https://admin.stepupdesign.site/v1/storefront`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "x-domain": domain,
        },
      }
    );

    const data = await res.json();

    return data?.result || null;
  } catch (error) {
    console.log("ERROR:", error);
    return null;
  }
};