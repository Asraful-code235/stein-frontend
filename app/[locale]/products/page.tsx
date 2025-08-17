// app/[locale]/products/page.tsx
import ProductsGrid from "@/components/home/ProductsGrid";
import Products from "@/components/products/index";
import {
  getAllColors,
  getAllThickness,
  getAllSizes,
  getAllCategories,
} from "@/lib/api";
import ErrorBoundary, { ContentErrorFallback, EmptyStateFallback } from "@/components/ErrorBoundary";
import { PageLoading } from "@/components/LoadingStates";

interface Props {
  searchParams: Record<string, string>;
  params: { locale: string };
}

export default async function ProductsPage({ searchParams, params }: Props) {
  const category = searchParams.category;

  // Fetch data with error handling
  const [categoriesData, colors, thickness, sizes] = await Promise.all([
    getAllCategories(params.locale).catch(() => ({ categories: [], details: null })),
    getAllColors({ locale: params.locale }).catch(() => []),
    getAllThickness({ locale: params.locale }).catch(() => []),
    getAllSizes({ locale: params.locale }).catch(() => []),
  ]);

  return (
    <ErrorBoundary fallback={ContentErrorFallback}>
      <Products
        colors={colors}
        thickness={thickness}
        sizes={sizes}
        category={category}
        locale={params.locale}
      />
    </ErrorBoundary>
  );
}
