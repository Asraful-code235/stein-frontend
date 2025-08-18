import GalleryBanner from "@/components/gallery/GalleryBanner";
import ProjectGallery from "@/components/gallery/ProjectGallery";
import { getProjectsData } from "@/lib/api";
import ErrorBoundary, { ContentErrorFallback, EmptyStateFallback } from "@/components/ErrorBoundary";

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: { locale: string };
  searchParams: { page?: string };
}) {
  const page = parseInt(searchParams.page || '1', 10);

  // Fetch data with error handling
  const Projects = await getProjectsData({
    locale: params.locale,
    page: page,
    limit: 12
  }).catch(() => ({
    projectsHeading: '',
    galleryCards: [],
    pagination: { page: 1, pageSize: 12, pageCount: 1, total: 0 }
  }));

  const first = Projects.projectsHeading;
  const cards = Projects?.galleryCards;
  const pagination = Projects?.pagination;

  return (
    <div className="bg-[#D4C0A8]">
      <ErrorBoundary fallback={ContentErrorFallback}>
        {first ? (
          <GalleryBanner data={first} />
        ) : (
          <EmptyStateFallback
            title="Gallery banner unavailable"
            description="The gallery banner is temporarily unavailable."
          />
        )}
      </ErrorBoundary>

      <div className="py-8">
        <ErrorBoundary fallback={ContentErrorFallback}>
          {cards && cards.length > 0 ? (
            <ProjectGallery projects={cards} pagination={pagination} />
          ) : (
            <EmptyStateFallback
              title="No projects available"
              description="Project gallery is empty or temporarily unavailable."
            />
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
