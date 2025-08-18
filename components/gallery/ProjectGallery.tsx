import React from "react";
import Image from "next/image";
import Link from "next/link";

type Project = {
  id: number;
  title: string;
  description: string;
  slug: string; // ✅ Add slug for navigation
  backgroundImage?: string;
  category?: {
    name: string;
  };
};

type Pagination = {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
};

const ProjectGallery = ({
  projects,
  pagination
}: {
  projects: Project[];
  pagination?: Pagination;
}) => {
  const columnCount = 3;
  const columns: Project[][] = Array.from({ length: columnCount }, () => []);

  projects.forEach((project, index) => {
    columns[index % columnCount].push(project);
  });

  // ✅ Generate pagination URLs
  const getPageUrl = (page: number) => {
    const params = new URLSearchParams();
    if (page > 1) {
      params.set('page', page.toString());
    }
    const queryString = params.toString();
    return `/projects${queryString ? `?${queryString}` : ''}`;
  };

  return (
    <div className="pb-8">
      <div className="mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {columns.map((column, colIndex) => (
            <div key={`column-${colIndex}`} className="space-y-6">
              {column.map((project) => {
                const imgSrc = project?.backgroundImage || "/fallback.jpg";

                return (
                  <Link
                    key={project.id}
                    href={`/projects/catalogue/${project.slug}`}
                    className="group relative rounded-lg overflow-hidden h-[300px] block hover:scale-105 transition-transform duration-300"
                  >
                    <div className="absolute inset-0">
                      <Image
                        src={imgSrc}
                        alt={project?.title || "Project Image"}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>

                      <div className="absolute inset-0 flex items-end justify-start opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="text-white text-left p-4">
                          <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* ✅ Pagination */}
        {pagination && pagination.pageCount > 1 && (
          <div className="flex justify-center items-center mt-12 space-x-2">
            {pagination.page > 1 ? (
              <Link
                href={getPageUrl(pagination.page - 1)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
              >
                Previous
              </Link>
            ) : (
              <span className="px-4 py-2 border border-gray-300 rounded-md opacity-50 cursor-not-allowed text-gray-400">
                Previous
              </span>
            )}

            <span className="px-4 py-2 text-sm text-gray-700">
              Page {pagination.page} of {pagination.pageCount} ({pagination.total} projects)
            </span>

            {pagination.page < pagination.pageCount ? (
              <Link
                href={getPageUrl(pagination.page + 1)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700"
              >
                Next
              </Link>
            ) : (
              <span className="px-4 py-2 border border-gray-300 rounded-md opacity-50 cursor-not-allowed text-gray-400">
                Next
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectGallery;
