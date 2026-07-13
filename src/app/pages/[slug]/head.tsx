import { headers } from 'next/headers';
import { getStoreFrontSSR } from '@/apis/storefrontApi';
import { getPageDetailsSSR } from '@/apis/pageApi';
import { stripHtmlAndLimit } from '@/lib/utils';

type HeadProps = {
    params: Promise<{ slug: string }>;
};

export default async function Head({ params }: HeadProps) {
    const { slug } = await params;

    const headersList = await headers();
    const protocol = headersList.get('x-forwarded-proto') || 'http';
    const host = headersList.get('host');
    const fullUrl = `${protocol}://${host}`;

    const [storefront, pageData] = await Promise.all([
        getStoreFrontSSR(fullUrl),
        getPageDetailsSSR(fullUrl, slug),
    ]);

    const hasSeoOverride = Boolean(
        pageData?.seo_title || pageData?.seo_description || pageData?.image_url
    );

    // If this page has no SEO overrides, let root layout metadata take full control.
    if (!hasSeoOverride) {
        return null;
    }

    const defaultTitle = `${storefront?.settings?.title || ''}${storefront?.settings?.tag_line != null ? ` - ${storefront?.settings?.tag_line}` : ''}`.trim();
    const defaultDescription = stripHtmlAndLimit(storefront?.settings?.description, 150);

    const title = pageData?.seo_title || defaultTitle;
    const description = pageData?.seo_description
        ? stripHtmlAndLimit(pageData.seo_description, 150)
        : defaultDescription;

    const image = pageData?.image_url || storefront?.settings?.social_logo || '';
    const pageUrl = `${fullUrl}/pages/${slug}`;

    return (
        <>
            <title>{title}</title>
            <meta name="description" content={description} />

            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={pageUrl} />
            <meta property="og:type" content="website" />
            {image ? <meta property="og:image" content={image} /> : null}

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            {image ? <meta name="twitter:image" content={image} /> : null}
        </>
    );
}
