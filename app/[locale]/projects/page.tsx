import GalleryBanner from "@/components/gallery/GalleryBanner";
import ProjectGallery from "@/components/gallery/ProjectGallery";
import { getProjectsData } from "@/lib/api";
import ErrorBoundary, { ContentErrorFallback, EmptyStateFallback } from "@/components/ErrorBoundary";

export default async function GalleryPage({
  params,
}: {
  params: { locale: string };
}) {
  // Fetch data with error handling
  const Projects = await getProjectsData({ locale: params.locale }).catch(() => ({
    projectsHeading: '',
    galleryCards: []
  }));

  const first = Projects.projectsHeading;
  const cards = Projects?.galleryCards;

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
            <ProjectGallery projects={cards} />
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
