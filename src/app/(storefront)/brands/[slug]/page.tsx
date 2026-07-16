import BrandPageClient from "./BrandPageClient";
import {getBrands} from "@/actions/brand.actions";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export default async function BrandPage({ params }: PageProps) {
    const { slug } = await params;
    const initialBrandData = await getBrands({
        slug,
        search: '',
        per_page: 12,
        sort_by: 'latest',
        page: 1
    });

    return <BrandPageClient initialBrandData={initialBrandData} brandSlug={slug} />;
}