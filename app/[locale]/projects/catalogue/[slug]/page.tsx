import ProjectCatalogueComponent from "@/components/project-catalogue-component";
import { getProjectCatalogueBySlug, getAllCategories } from "@/lib/api";
import React from "react";

interface PageProps {
  params: {
    locale: string;
    slug: string;
  };
  searchParams: {
    category?: string;
    page?: string;
  };
}

async function page({ params, searchParams }: PageProps) {
  const { locale, slug } = params;
  const category = searchParams.category || 'all';
  const page = parseInt(searchParams.page || '1', 10);
  const limit = 20;

  try {
    // Fetch project catalogue data and categories in parallel
    const [projectCatalogue, categoriesData] = await Promise.all([
      getProjectCatalogueBySlug({
        locale,
        slug,
        category: category === 'all' ? null : category,
        page,
        limit
      }),
      getAllCategories(locale)
    ]);

    return (
      <div>
        <ProjectCatalogueComponent
          projectData={projectCatalogue}
          categoriesData={categoriesData}
          currentCategory={category}
          currentPage={page}
        />
      </div>
    );
  } catch (error) {
    console.error("Error loading project catalogue:", error);
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-center">Project Not Found</h1>
        <p className="text-center mt-4">The requested project could not be found.</p>
      </div>
    );
  }
}

export default page;
