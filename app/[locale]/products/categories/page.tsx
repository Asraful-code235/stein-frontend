// app/[locale]/products/categories/page.tsx
import ProductsGrid from "@/components/home/ProductsGrid";
import Products from "@/components/products/index";
import { getAllCategories } from "@/lib/api";
import Vision from "@/components/home/Vision";
import ErrorBoundary, { ContentErrorFallback, EmptyStateFallback } from "@/components/ErrorBoundary";
import Link from "next/link";

interface Props {
  searchParams: Record<string, string>;
  params: { locale: string };
}

export default async function CategoriesPage({ searchParams, params }: Props) {
  // Fetch data with error handling
  const categoriesData = await getAllCategories(params.locale).catch(() => ({
    categories: [],
    details: null
  }));

  const { categories, details } = categoriesData;

  return (
    <div>
      <ErrorBoundary fallback={ContentErrorFallback}>
        {details?.premiumDetails && categories?.length > 0 ? (
          <Vision details={details} data={categories} />
        ) : (
          <EmptyStateFallback
            title="Categories unavailable"
            description="Product categories are temporarily unavailable."
          />
        )}
      </ErrorBoundary>

      {/* Category Grid for Navigation */}
      <ErrorBoundary fallback={ContentErrorFallback}>
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold mb-6">Browse by Category</h2>
          {categories && categories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category: any) => (
                <Link
                  key={category.id}
                  href={`/${params.locale}/products?category=${category.slug}`}
                  className="group block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {category.description}
                    </p>
                    <span className="text-blue-600 font-medium group-hover:underline">
                      View Products →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyStateFallback
              title="No categories available"
              description="Product categories will be displayed here when available."
            />
          )}
        </div>
      </ErrorBoundary>
    </div>
  );
}
