import CategoryPageClient from "./CategoryPageClient";
import {getCategories} from "@/actions/category.actions";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: PageProps) {
    const { slug } = await params;
    const initialCategoryData = await getCategories({
        slug,
        search: '',
        per_page: 12,
        sort_by: 'latest',
        page: 1
    });

    return <CategoryPageClient initialCategoryData={initialCategoryData} categorySlug={slug} />;
}