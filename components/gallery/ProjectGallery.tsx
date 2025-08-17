import React from "react";
import Image from "next/image";

type Project = {
  id: number;
  title: string;
  description: string;
  backgroundImage?: string;
  category?: {
    name: string;
  };
};

const ProjectGallery = ({ projects }: { projects: Project[] }) => {
  const columnCount = 3;
  const columns: Project[][] = Array.from({ length: columnCount }, () => []);

  projects.forEach((project, index) => {
    columns[index % columnCount].push(project);
  });

  return (
    <div className="pb-8">
      <div className="mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {columns.map((column, colIndex) => (
            <div key={`column-${colIndex}`} className="space-y-6">
              {column.map((project) => {
                const imgSrc = project?.backgroundImage || "/fallback.jpg";

                return (
                  <div
                    key={project.id}
                    className="group relative rounded-lg overflow-hidden h-[400px]"
                  >
                    <div className="absolute inset-0">
                      <Image
                        src={imgSrc}
                        alt={project?.title || "Project Image"}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-black/20"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectGallery;
