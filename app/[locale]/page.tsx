// app/[lang]/page.tsx
import {
  getAllCategories,
  getDiscoveryData,
  getHeroData,
  projectShowcaseData,
  getAllCollections,
  getCollectionData,
} from "@/lib/api";
import Hero from "@/components/home/Banner";
import QuoteSection from "@/components/home/StorySection";
import GallerySection from "@/components/home/ProjectShowcase";
import Vision from "@/components/home/Vision";
import Collections from "@/components/home/Collections";
import ParallaxWrapper from "@/components/parallelWrapper";
import ErrorBoundary, {
  ContentErrorFallback,
  EmptyStateFallback,
} from "@/components/ErrorBoundary";
import { SectionLoading } from "@/components/LoadingStates";

export default async function Page({ params }: { params: { locale: string } }) {
  // Fetch data with error handling - each function now returns fallback data on error
  const [
    heroData,
    categoriesData,
    discoveryData,
    projectShowcase,
    collectionData,
    collectionCards,
  ] = await Promise.all([
    getHeroData(params.locale).catch(() => null),
    getAllCategories(params.locale).catch(() => ({
      categories: [],
      details: null,
    })),
    getDiscoveryData(params.locale).catch(() => ({ discoveryContent: null })),
    projectShowcaseData(params.locale).catch(() => ({
      title: "",
      description: "",
      images: [],
    })),
    getCollectionData({ locale: params.locale }).catch(() => null),
    getAllCollections(params.locale).catch(() => ({ collections: [] })),
  ]);

  const { categories, details } = categoriesData || {
    categories: [],
    details: null,
  };

  console.log("projectShowcase", projectShowcase);

  return (
    <ParallaxWrapper>
      <div className="relative">
        <ErrorBoundary fallback={ContentErrorFallback}>
          {heroData ? <Hero data={heroData} /> : null}
        </ErrorBoundary>

        {details?.premiumDetails && categories?.length > 0 ? (
          <Vision details={details} data={categories} />
        ) : null}

        {/* <ErrorBoundary fallback={ContentErrorFallback}>
          {discoveryData?.discoveryContent ? (
            <QuoteSection discoveryData={discoveryData.discoveryContent} />
          ) : (
            <EmptyStateFallback
              title="Story content unavailable"
              description="Our story section is temporarily unavailable."
            />
          )}
        </ErrorBoundary> */}

        <ErrorBoundary fallback={ContentErrorFallback}>
          {projectShowcase?.images?.length > 0 ? (
            <GallerySection data={projectShowcase} />
          ) : (
            <EmptyStateFallback
              title="Gallery unavailable"
              description="Project gallery is temporarily unavailable."
            />
          )}
        </ErrorBoundary>

        {/* <ErrorBoundary fallback={ContentErrorFallback}>
          <Collections
            collectionCards={collectionCards?.collections || []}
            data={collectionData}
            locale={params?.locale}
          />
        </ErrorBoundary> */}
      </div>
    </ParallaxWrapper>
  );
}
