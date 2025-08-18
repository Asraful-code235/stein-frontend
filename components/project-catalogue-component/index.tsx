"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

interface ProjectCatalogueProps {
  projectData: {
    project: {
      id: number;
      documentId: string;
      title: string;
      slug: string;
      description: string;
      mainImage?: any;
    };
    images: Array<{
      id: string | number;
      type: 'product' | 'custom';
      title: string;
      slug?: string;
      image: any;
      category?: any;
      productId?: number;
      documentId?: string;
      customImageId?: number;
    }>;
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
    total: number;
  };
  categoriesData: any;
  currentCategory: string;
  currentPage: number;
}

const ProjectCatalogueComponent: React.FC<ProjectCatalogueProps> = ({
  projectData,
  categoriesData,
  currentCategory,
  currentPage,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);

  const { project, images, pagination } = projectData;

  // Generate URL for category filter
  const getCategoryUrl = (categorySlug: string) => {
    const params = new URLSearchParams();

    if (categorySlug !== 'all') {
      params.set('category', categorySlug);
    }

    const queryString = params.toString();
    return `${window.location.pathname}${queryString ? `?${queryString}` : ''}`;
  };

  // Generate URL for pagination
  const getPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (page === 1) {
      params.delete('page');
    } else {
      params.set('page', page.toString());
    }

    const queryString = params.toString();
    return `${window.location.pathname}${queryString ? `?${queryString}` : ''}`;
  };

  // Handle product click
  const handleProductClick = (image: any) => {
    if (image.type === 'product' && image.slug) {
      router.push(`/products/${image.slug}`);
    }
  };

  // Get image URL with fallback
  const getImageUrl = (image: any) => {
    if (!image) return '/placeholder-image.jpg';
    
    const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.replace('/api', '') || 'http://localhost:1337';
    
    if (image.url) {
      return image.url.startsWith('http') ? image.url : `${baseUrl}${image.url}`;
    }
    
    return '/placeholder-image.jpg';
  };

  // Generate pagination numbers
  const generatePaginationNumbers = () => {
    const { page, pageCount } = pagination;
    const numbers = [];
    const maxVisible = 5;
    
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(pageCount, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      numbers.push(i);
    }
    
    return numbers;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header Section */}
      <div className="bg-[#D4C0A8] mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-product-gradient">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-inter text-[#101820] mb-6">
            {project.title}
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto font-sans text-[#101820] leading-relaxed">
            {project.description}
          </p>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white px-4 md:px-6 py-4 md:py-20">
        <div className="max-w-7xl mx-auto">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-4 justify-center mb-8">
            <Link
              href={getCategoryUrl('all')}
              className={`px-6 py-2 rounded-full font-medium transition-colors ${
                currentCategory === 'all'
                  ? 'bg-[#CB7856] text-white'
                  : 'border border-[#CFBBA4] text-[#CFBBA4] hover:bg-[#CFBBA4] hover:text-white'
              }`}
            >
              All Categories
            </Link>

            {categoriesData?.categories?.map((category: any) => (
              <Link
                key={category.id}
                href={getCategoryUrl(category.slug)}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  currentCategory === category.slug
                    ? 'bg-[#CB7856] text-white'
                    : 'border border-[#CFBBA4] text-[#CFBBA4] hover:bg-[#CFBBA4] hover:text-white'
                }`}
              >
                {category.title || category.name}
              </Link>
            ))}
          </div>

          {/* Products Grid */}
          {images.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {images.map((image) => (
                <div
                  key={`${image.type}-${image.id}`}
                  className={`bg-white hover:cursor-pointer rounded-lg shadow overflow-hidden hover:shadow-lg transition relative ${
                    image.type === 'product' ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => handleProductClick(image)}
                  onMouseEnter={() => setHoveredProduct(`${image.type}-${image.id}`)}
                  onMouseLeave={() => setHoveredProduct(null)}
                >
                  <div className="h-[300px] bg-gray-200 relative">
                    <Image
                      src={getImageUrl(image.image)}
                      alt={image.title}
                      width={500}
                      height={500}
                      className="object-cover w-full h-full"
                    />

                    {/* Hover overlay with product title */}
                    {hoveredProduct === `${image.type}-${image.id}` && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center transition-opacity">
                        <div className="text-white text-center p-4">
                          <h3 className="font-semibold text-lg mb-2">
                            {image.title}
                          </h3>
                          {image.type === 'product' && (
                            <p className="text-sm opacity-90">
                              Click to view product details
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">
                No images found for the selected category.
              </p>
              <Link
                href={getCategoryUrl('all')}
                className="mt-2 text-[#CB7856] hover:underline inline-block"
              >
                Show all categories
              </Link>
            </div>
          )}

          {/* Pagination */}
          {pagination.pageCount > 1 && (
            <div className="flex justify-center items-center mt-8 space-x-2">
              {pagination.page > 1 ? (
                <Link
                  href={getPageUrl(pagination.page - 1)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Previous
                </Link>
              ) : (
                <span className="px-4 py-2 border border-gray-300 rounded-md opacity-50 cursor-not-allowed">
                  Previous
                </span>
              )}

              <span className="px-4 py-2 text-sm text-gray-700">
                Page {pagination.page} of {pagination.pageCount} ({pagination.total} products)
              </span>

              {pagination.page < pagination.pageCount ? (
                <Link
                  href={getPageUrl(pagination.page + 1)}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Next
                </Link>
              ) : (
                <span className="px-4 py-2 border border-gray-300 rounded-md opacity-50 cursor-not-allowed">
                  Next
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCatalogueComponent;
