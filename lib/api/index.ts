function getAssetUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_BACKEND_URL?.replace("/api", "")}${path}`;
}

// Types for better error handling
interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

interface ApiError {
  error: {
    status: number;
    name: string;
    message: string;
    details?: any;
  };
}

// Utility function for authenticated API calls with error handling
function createAuthenticatedFetch() {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  // Add authorization header if token is available
  const token = process.env.STRAPI_API_TOKEN || process.env.NEXT_PUBLIC_STRAPI_API_TOKEN;
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return async (url: string, options: RequestInit = {}): Promise<Response> => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      return response;
    } catch (error) {
      console.error("Network error:", error);
      throw new Error("Network error occurred while fetching data");
    }
  };
}

// Safe API call wrapper with error handling
async function safeApiCall<T>(
  apiCall: () => Promise<Response>,
  fallbackData: T,
  errorMessage: string = "Failed to fetch data"
): Promise<T> {
  try {
    const response = await apiCall();

    if (!response.ok) {
      console.warn(
        `API call failed with status ${response.status}: ${errorMessage}`
      );
      return fallbackData;
    }

    const data = await response.json();
    return data?.data || fallbackData;
  } catch (error) {
    console.error(`${errorMessage}:`, error);
    return fallbackData;
  }
}

const authenticatedFetch = createAuthenticatedFetch();
export async function getVisionData(locale: any) {
  const fallbackData = {
    name: [],
    backgroundImage: null,
    contentSection: null,
  };

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  return await safeApiCall(
    () =>
      authenticatedFetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/pages?${params.toString()}`
      ),
    [],
    "Failed to fetch vision data"
  )
    .then((data: any[]) => {
      const page = data?.[0];
      const iconDetailsSection = page?.Sections?.find(
        (section: any) => section.__component === "common.icon-details"
      );

      if (!iconDetailsSection) {
        return fallbackData;
      }

      const { name, backgroundImage, contentSection } = iconDetailsSection;
      return { name, backgroundImage, contentSection };
    })
    .catch(() => fallbackData);
}

export async function getHeroData(locale: any) {
  // Build URL with proper query parameters
  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  const res = await authenticatedFetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/pages?${params.toString()}`
  );

  if (!res.ok) throw new Error("Failed to fetch Growth content");

  const data = await res.json();

  const page = data?.data?.[0];

  // Step 2: Access the sections array
  const sections = page?.Sections || [];

  // Step 3: Find the "common.main-banner" component
  const mainBanner = sections.find(
    (section: any) => section.__component === "common.main-banner"
  );

  // Step 4: Extract relevant data
  const heroSection = mainBanner?.HeroSection?.[0] || null;
  const videoUrl = mainBanner?.backgroundVideo?.url
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${mainBanner.backgroundVideo.url}`
    : null;

  const buttonOneTitle = mainBanner?.buttonOneTitle || "";
  const buttonTwoTitle = mainBanner?.buttonTwoTitle || "";

  return {
    heroSection,
    videoUrl,
    buttonOneTitle,
    buttonTwoTitle,
  };
}

export async function getAllCategories(locale: any) {
  // 1️⃣ Read from env
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const categoriesParams = new URLSearchParams({
    locale: locale,
    populate: "backgroundImage",
  });

  const pagesParams = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  const categoriesUrl = `${apiURL}/categories?${categoriesParams.toString()}`;
  const pagesUrl = `${apiURL}/pages?${pagesParams.toString()}`;

  try {
    const [productsRes, pagesRes] = await Promise.all([
      authenticatedFetch(categoriesUrl),
      authenticatedFetch(pagesUrl),
    ]);

    console.log("Categories API status:", productsRes.status);
    console.log("Pages API status:", pagesRes.status);

    // 3️⃣ Handle API responses with fallbacks
    let productsData = [];
    let pagesData = [];

    if (productsRes.ok) {
      const productsJson = await productsRes.json();
      productsData = productsJson.data || [];
    } else {
      console.error(`Categories fetch failed: ${productsRes.statusText}`);
    }

    if (pagesRes.ok) {
      const pagesJson = await pagesRes.json();
      pagesData = pagesJson.data || [];
    } else {
      console.error(`Pages fetch failed: ${pagesRes.statusText}`);
    }

    // 5️⃣ Extract premium-products section info (with fallback)
    const page = pagesData?.[0];
    const premiumSection = page?.Sections?.find(
      (sec: any) => sec.__component === "common.premium-products"
    );

    // Provide fallback details if premium section doesn't exist
    const details = {
      premiumBackgroundImage: premiumSection?.backgroundImage?.url
        ? `${assetURL}${premiumSection.backgroundImage.url}`
        : null,
      premiumDetails: {
        title: premiumSection?.commonSection?.title ?? "Premium Materials",
        subTitle:
          premiumSection?.commonSection?.subTitle ?? "Quality & Excellence",
        description:
          premiumSection?.commonSection?.description ??
          "Discover our premium collection of materials for your projects.",
      },
    };

    // 6️⃣ Shape categories array with backgroundImage
    const categories = productsData.map((category: any) => ({
      id: category.id,
      title: category.name,
      slug: category?.slug,
      description: category.description,
      documentId: category.documentId,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
      publishedAt: category.publishedAt,
      backgroundImage: category.backgroundImage?.url
        ? `${assetURL}${category.backgroundImage.url}`
        : null,
      backgroundImageAlt: category.backgroundImage?.alternativeText || "",
      backgroundImageName: category.backgroundImage?.name || "",
    }));

    return {
      details,
      categories,
    };
  } catch (error) {
    console.error("Error in getAllCategories:", error);
    // ✅ Return default data on error
    return {
      details: {
        premiumBackgroundImage: null,
        premiumDetails: {
          title: "Premium Materials",
          subTitle: "Quality & Excellence",
          description: "Discover our premium collection of materials for your projects.",
        },
      },
      categories: [],
    };
  }
}

export async function getDiscoveryData(locale: string) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  try {
    const discoveryRes = await authenticatedFetch(`${apiURL}/pages?${params.toString()}`);

    if (!discoveryRes.ok) {
      console.error("Discovery API failed:", discoveryRes.status, discoveryRes.statusText);
      throw new Error("Failed to fetch discovery data");
    }

    // ✅ Parse JSON
    const discoveryJson = await discoveryRes.json();

    // ✅ Find the discovery section - try multiple possible component names
    let discoveryData = null;
    if (discoveryJson?.data?.length > 0) {
      for (const page of discoveryJson.data) {
        if (page.Sections) {
          discoveryData = page.Sections.find((section: any) =>
            section.__component === "common.discovery-section" ||
            section.__component === "common.discovery" ||
            section.__component === "sections.discovery" ||
            section.__component === "discovery-section" ||
            section.__component === "discovery"
          );
          if (discoveryData) break;
        }
      }
    }

    if (!discoveryData) {
      return {
        discoveryContent: {
          title: "Discover",
          subTitle: "Excellence",
          description: "Explore our premium materials and exceptional craftsmanship.",
          backgroundImage: "/img.jpg", // Use existing image
        }
      };
    }

    const discoveryContent = {
      title: discoveryData?.DiscoverySection?.title || "Discover",
      subTitle: discoveryData?.DiscoverySection?.subTitle || "Excellence",
      description: discoveryData?.DiscoverySection?.description || "Explore our premium materials and exceptional craftsmanship.",
      backgroundImage: discoveryData?.backgroundImage?.url
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${discoveryData.backgroundImage.url}`
        : "/img.jpg", // Use existing image
    };

    return { discoveryContent };
  } catch (error) {
    console.error("Error in getDiscoveryData:", error);
    // ✅ Return default data on error
    return {
      discoveryContent: {
        title: "Discover",
        subTitle: "Excellence",
        description: "Explore our premium materials and exceptional craftsmanship.",
        backgroundImage: "/img.jpg", // Use existing image
      }
    };
  }
}

// 🚀 UPDATED: Complete Project Showcase Function with All Image Fields
export async function projectShowcaseData(locale: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  // ✅ FIXED: Use projects endpoint instead of pages/galleries
  const projectsParams = new URLSearchParams({
    locale: locale,
    publicationState: "preview",

    // ✅ COMPLETE: Populate all image fields and relations
    "populate[mainImage]": "*",
    "populate[beforeImages]": "*",
    "populate[afterImages]": "*",
    "populate[processImages]": "*",
    "populate[projectImages][populate][linkedProducts][populate][mainImage]": "*",
    "populate[projectImages][populate][linkedProducts][populate][gallery]": "*",
    "populate[projectImages][populate][linkedProducts][populate][category]": "*",
    "populate[projectImages][populate][customImage]": "*",
    "populate[projectImages][populate][customCategory]": "*",
    "populate[materialsUsed][populate][mainImage]": "*",
    "populate[materialsUsed][populate][category]": "*",
    "populate[testimonial][populate][clientPhoto]": "*",

    // ✅ FILTERS: Only featured projects for showcase
    "filters[featured][$eq]": "true",

    // ✅ SORTING: Most recent first
    "sort[0]": "completionDate:desc",
  });

  // ✅ FIXED: Also fetch pages data to get title and description from project showcase section
  const pagesParams = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  try {
    const [projectsRes, pagesRes] = await Promise.all([
      authenticatedFetch(`${apiURL}/projects?${projectsParams.toString()}`),
      authenticatedFetch(`${apiURL}/pages?${pagesParams.toString()}`)
    ]);

    if (!projectsRes?.ok) {
      throw new Error("Failed to fetch project data");
    }

    if (!pagesRes?.ok) {
      throw new Error("Failed to fetch pages data");
    }

    const projectsJson = await projectsRes.json();
    const pagesJson = await pagesRes.json();

    // ✅ EXTRACT: Get title and description from pages project showcase section
    const showcaseSection = pagesJson?.data?.[0]?.Sections?.find(
      (section: any) => section.__component === "common.project-showcase"
    );

    const projects = projectsJson?.data?.map((project: any) => {
      const attrs = project.attributes || project;

      return {
        id: project.id,
        documentId: project.documentId,
        title: attrs.title,
        slug: attrs.slug,
        description: attrs.description,
        shortDescription: attrs.shortDescription,
        projectCategory: attrs.projectCategory,
        location: attrs.location,
        client: attrs.client,
        completionDate: attrs.completionDate,
        projectSize: attrs.projectSize,
        featured: attrs.featured,
        challenges: attrs.challenges,
        solutions: attrs.solutions,
        results: attrs.results,

        // 🖼️ MAIN IMAGE
        mainImage: attrs.mainImage ? (() => {
          const img = attrs.mainImage;
          return {
            id: img.id,
            url: img.formats?.large?.url ?
              `${assetURL}${img.formats.large.url}` :
              `${assetURL}${img.url}`,
            thumbnail: img.formats?.thumbnail?.url ?
              `${assetURL}${img.formats.thumbnail.url}` :
              `${assetURL}${img.url}`,
            alt: img.alternativeText || attrs.title,
            caption: img.caption,
            width: img.width,
            height: img.height
          };
        })() : null,

        // 🖼️ BEFORE IMAGES (Multiple)
        beforeImages: (attrs.beforeImages || []).map((img: any) => ({
          id: img.id,
          url: img.formats?.large?.url ?
            `${assetURL}${img.formats.large.url}` :
            `${assetURL}${img.url}`,
          thumbnail: img.formats?.thumbnail?.url ?
            `${assetURL}${img.formats.thumbnail.url}` :
            `${assetURL}${img.url}`,
          alt: img.alternativeText || `${attrs.title} - Before`,
          caption: img.caption,
          width: img.width,
          height: img.height
        })),

        // 🖼️ AFTER IMAGES (Multiple)
        afterImages: (attrs.afterImages || []).map((img: any) => ({
          id: img.id,
          url: img.formats?.large?.url ?
            `${assetURL}${img.formats.large.url}` :
            `${assetURL}${img.url}`,
          thumbnail: img.formats?.thumbnail?.url ?
            `${assetURL}${img.formats.thumbnail.url}` :
            `${assetURL}${img.url}`,
          alt: img.alternativeText || `${attrs.title} - After`,
          caption: img.caption,
          width: img.width,
          height: img.height
        })),

        // 🖼️ PROCESS IMAGES (Multiple)
        processImages: (attrs.processImages || []).map((img: any) => ({
          id: img.id,
          url: img.formats?.large?.url ?
            `${assetURL}${img.formats.large.url}` :
            `${assetURL}${img.url}`,
          thumbnail: img.formats?.thumbnail?.url ?
            `${assetURL}${img.formats.thumbnail.url}` :
            `${assetURL}${img.url}`,
          alt: img.alternativeText || `${attrs.title} - Process`,
          caption: img.caption,
          width: img.width,
          height: img.height
        })),

        // 🔍 SEO
        seoTitle: attrs.seoTitle,
        seoDescription: attrs.seoDescription,

        // 📅 Timestamps
        createdAt: attrs.createdAt,
        updatedAt: attrs.updatedAt,
        publishedAt: attrs.publishedAt
      };
    }) || [];

    return {
      title: showcaseSection?.title || "Our Projects",
      description: showcaseSection?.description || "Discover our latest projects and transformations",
      projects,
      images: projects, // For backward compatibility with existing frontend
      total: projectsJson.meta?.pagination?.total || projects.length,
      pagination: projectsJson.meta?.pagination
    };

  } catch (error) {
    console.error("Error fetching project showcase data:", error);
    throw error;
  }
}


export async function getProductsByCategorySlug({ categorySlug, locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    "filters[category][slug][$eq]": categorySlug,
    locale: locale,
    // ✅ ONLY VALID POPULATE PARAMETERS (following CLEAN_FRONTEND_QUERY.js)
    "populate[mainImage]": "*",
    "populate[gallery]": "*",
    "populate[backgroundImage]": "*",
    "populate[category]": "*",
    "populate[colors]": "*",
    "populate[sizes]": "*",
    "populate[thickness]": "*",
    "populate[dimensions]": "*",
    "populate[technicalSpecs]": "*",
    "populate[variations][populate][sizes]": "*",
    "populate[variations][populate][colors]": "*",
    "populate[variations][populate][thicknesses]": "*",
    "populate[catalogue][populate][file]": "*",
  });

  const res = await authenticatedFetch(
    `${apiURL}/products?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const json = await res.json();

  const products =
    json?.data?.map((item: any) => {
      // Handle both Strapi v4 format and flattened format
      const attrs = item.attributes || item;
      const mainImage = attrs.mainImage?.data?.attributes || attrs.mainImage;
      const backgroundImage = attrs.backgroundImage?.data?.attributes || attrs.backgroundImage;
      const category = attrs.category?.data?.attributes || attrs.category;

      return {
        id: item.id,
        name: attrs.name,
        slug: attrs.slug,
        price: attrs.price,
        description: attrs.description,

        image: mainImage?.formats?.thumbnail?.url
          ? assetURL + mainImage.formats.thumbnail.url
          : mainImage?.url
          ? assetURL + mainImage.url
          : backgroundImage?.formats?.thumbnail?.url
          ? assetURL + backgroundImage.formats.thumbnail.url
          : backgroundImage?.url
          ? assetURL + backgroundImage.url
          : null,

        category: category?.name,
        categorySlug: category?.slug,

      // ✅ Variations cleaned up
      // variations: item.variations?.map((variation: any) => ({
      //   label: variation.label?.trim(),
      //   values: Array.isArray(variation.value)
      //     ? variation.value.map((v: any) => v.value)
      //     : [],
      // })) || [],

        // ✅ Catalogue
        catalogue: attrs.catalogue?.data?.attributes
          ? {
              title: attrs.catalogue.data.attributes.title,
              fileUrl: attrs.catalogue.data.attributes.file?.data?.attributes?.url
                ? assetURL + attrs.catalogue.data.attributes.file.data.attributes.url
                : null,
            }
          : attrs.catalogue
          ? {
              title: attrs.catalogue.title,
              fileUrl: attrs.catalogue.file?.url
                ? assetURL + attrs.catalogue.file.url
                : null,
            }
          : null,
      };
    }) || [];

  return products;
}

export async function getAllProducts({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    locale: locale,
    // ✅ ONLY VALID POPULATE PARAMETERS (following CLEAN_FRONTEND_QUERY.js)
    "populate[mainImage]": "*",
    "populate[gallery]": "*",
    "populate[backgroundImage]": "*",
    "populate[category]": "*",
    "populate[colors]": "*",
    "populate[sizes]": "*",
    "populate[thickness]": "*",
    "populate[dimensions]": "*",
    "populate[technicalSpecs]": "*",
    "populate[variations][populate][sizes]": "*",
    "populate[variations][populate][colors]": "*",
    "populate[variations][populate][thicknesses]": "*",
    "populate[catalogue][populate][file]": "*",
  });

  const res = await authenticatedFetch(
    `${apiURL}/products?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const json = await res.json();

  const products =
    json?.data?.map((item: any) => {
      // Handle both Strapi v4 format and flattened format
      const attrs = item.attributes || item;
      const mainImage = attrs.mainImage?.data?.attributes || attrs.mainImage;
      const backgroundImage = attrs.backgroundImage?.data?.attributes || attrs.backgroundImage;
      const category = attrs.category?.data?.attributes || attrs.category;

      return {
        id: item.id,
        name: attrs.name,
        slug: attrs.slug,
        price: attrs.price,
        description: attrs.description,

        image: mainImage?.formats?.thumbnail?.url
          ? assetURL + mainImage.formats.thumbnail.url
          : mainImage?.url
          ? assetURL + mainImage.url
          : backgroundImage?.formats?.thumbnail?.url
          ? assetURL + backgroundImage.formats.thumbnail.url
          : backgroundImage?.url
          ? assetURL + backgroundImage.url
          : null,

        category: category?.name,
        categorySlug: category?.slug,

        catalogue: attrs.catalogue?.data?.attributes
          ? {
              title: attrs.catalogue.data.attributes.title,
              fileUrl: attrs.catalogue.data.attributes.file?.data?.attributes?.url
                ? assetURL + attrs.catalogue.data.attributes.file.data.attributes.url
                : null,
            }
          : attrs.catalogue
          ? {
              title: attrs.catalogue.title,
              fileUrl: attrs.catalogue.file?.url
                ? assetURL + attrs.catalogue.file.url
                : null,
            }
          : null,
      };
    }) || [];

  return products;
}

export async function getAllColors({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    locale: locale,
    populate: "*",
  });

  const res = await authenticatedFetch(`${apiURL}/colors?${params.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const json = await res.json();
  const Colors = json?.data?.map(({ id, value }: any) => ({
    id,
    value,
  }));

  return Colors;
}

export async function getAllSizes({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const params = new URLSearchParams({
    locale: locale,
    populate: "*",
  });

  const res = await authenticatedFetch(`${apiURL}/sizes?${params.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const json = await res.json();

  const Sizes = json?.data?.map(({ id, size }: any) => ({
    id,
    value: size,
  }));

  return Sizes;
}

export async function getAllThickness({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    locale: locale,
    populate: "*",
  });

  const res = await authenticatedFetch(
    `${apiURL}/thicknesses?${params.toString()}`
  );
  if (!res.ok) {
    throw new Error("Failed to fetch products");
  }

  const json = await res.json();

  const Thickness = json?.data.map(({ id, value }: any) => ({
    id,
    value,
  }));

  return Thickness;
}
export async function getFilteredProducts({
  locale,
  selectedFilters,
  category,
}: {
  selectedFilters: {
    Colors: string[];
    Sizes: string[];
    Thickness: string[];
    Collection: string[];
  };
  locale: string;
  category: string | null;
}) {
  // Use Next.js API route instead of direct Strapi call
  const params = new URLSearchParams({
    locale,
  });

  // Add filters as query parameters
  if (selectedFilters.Colors.length) {
    params.append('colors', selectedFilters.Colors.join(','));
  }
  if (selectedFilters.Sizes.length) {
    params.append('sizes', selectedFilters.Sizes.join(','));
  }
  if (selectedFilters.Thickness.length) {
    params.append('thickness', selectedFilters.Thickness.join(','));
  }
  if (selectedFilters.Collection.length) {
    params.append('collection', selectedFilters.Collection.join(','));
  }
  if (category) {
    params.append('category', category);
  }

  const apiUrl = `/api/products?${params.toString()}`;

  const res = await fetch(apiUrl);

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    console.error('Failed to fetch filtered products:', errorData);
    throw new Error("Failed to fetch filtered products");
  }

  const data = await res.json();
  return data || [];
}

export async function getLayoutData(locale: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const fallbackData = {
    id: null,
    documentId: null,
    createdAt: null,
    updatedAt: null,
    publishedAt: null,
    locale: locale,
    headerLinks: [],
    footer: {
      tagline: "",
      copyrightText: "",
      logoName: "",
      quickLinks: [],
      materialLinks: [],
      legalLinks: [],
      contactInfo: {},
    },
    logo: null,
  };

  const params = new URLSearchParams({
    locale: locale,
    "populate[header][populate]": "*",
    "populate[footer][populate]": "*",
    "populate[logo][populate]": "*",
  });

  return await safeApiCall(
    () => authenticatedFetch(`${apiURL}/skeletons?${params.toString()}`),
    [],
    "Failed to fetch layout data"
  )
    .then((data: any[]) => {
      const assetURL = apiURL.replace(/\/api\/?$/, "");

      // Get first layout item
      const layoutData =
        Array.isArray(data) && data.length > 0 ? data[0] : null;

      if (!layoutData) return fallbackData;

      const {
        id,
        documentId,
        createdAt,
        updatedAt,
        publishedAt,
        locale: layoutLocale,
        header = [],
        footer = [],
        logo = [],
      } = layoutData;

      const headerItem =
        Array.isArray(header) && header.length > 0 ? header[0] : null;
      const headerLinks = headerItem?.headerLinks ?? [];

      // ✅ Properly extract footer item
      const footerItem =
        Array.isArray(footer) && footer.length > 0 ? footer[0] : null;

      const logoItem =
        Array.isArray(logo) && logo.length > 0 ? logo[0]?.logo : null;

      const formattedLogo = logoItem
        ? {
            ...logoItem,
            url: `${assetURL}${logoItem.url}`,
          }
        : null;

      return {
        id,
        documentId,
        createdAt,
        updatedAt,
        publishedAt,
        locale: layoutLocale,
        headerLinks,
        footer: {
          tagline: footerItem?.tagline || "",
          copyrightText: footerItem?.copyrightText || "",
          logoName: footerItem?.logoName || "",
          quickLinks: footerItem?.quickLinks ?? [],
          materialLinks: footerItem?.materialLinks ?? [],
          legalLinks: footerItem?.legalLinks ?? [],
          contactInfo: footerItem?.contactInfo ?? {},
        },
        logo: formattedLogo,
      };
    })
    .catch(() => fallbackData);
}

export async function getRequestFormData({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const res = await authenticatedFetch(
    `${apiURL}/request-form?locale=${locale}&populate=formTitle,fieldName`
  );
  if (!res.ok) {
    throw new Error("Failed to fetch request form data");
  }

  const json = await res.json();
  const data = json;

  if (!data) {
    throw new Error("No form data found");
  }

  const { id, documentId, createdAt, updatedAt, formTitle, fieldName } = data;

  return {
    id,
    documentId,
    createdAt,
    updatedAt,
    formTitle: {
      id: formTitle.id,
      title: formTitle.title,
      subTitle: formTitle.subTitle,
      description: formTitle.description,
    },
    fields: Array.isArray(fieldName)
      ? fieldName.map((f: any) => ({
          id: f.id,
          name: f.name,
        }))
      : [],
  };
}

export async function SendMessageFormData({ locale }: { locale: string }) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const res = await authenticatedFetch(
    `${apiURL}/request-form?locale=${locale}&populate=formTitle,fieldName`
  );
  if (!res.ok) {
    throw new Error("Failed to fetch request form data");
  }

  const json = await res.json();
  const data = json;

  if (!data) {
    throw new Error("No form data found");
  }

  const { id, documentId, createdAt, updatedAt, formTitle, fieldName } = data;

  return {
    id,
    documentId,
    createdAt,
    updatedAt,
    formTitle: {
      id: formTitle.id,
      title: formTitle.title,
      subTitle: formTitle.subTitle,
      description: formTitle.description,
    },
    fields: Array.isArray(fieldName)
      ? fieldName.map((f: any) => ({
          id: f.id,
          name: f.name,
        }))
      : [],
  };
}

export async function getProjectsData({
  locale,
  page = 1,
  limit = 12
}: {
  locale: string;
  page?: number;
  limit?: number;
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  // ✅ STEP 1: Get individual projects for gallery with pagination
  const projectsParams = new URLSearchParams({
    locale: locale,
    "populate[mainImage]": "*",
    "pagination[page]": page.toString(),
    "pagination[pageSize]": limit.toString(),
  });

  try {
    const projectsRes = await authenticatedFetch(`${apiURL}/projects?${projectsParams.toString()}`);

    if (!projectsRes.ok) {
      throw new Error("Failed to fetch projects data");
    }

    const projectsJson = await projectsRes.json();

    // ✅ STEP 2: Create default banner data (since projects-showcase doesn't exist)
    const bannerData = {
      title: "Our",
      subTitle: "Projects",
      description: "Discover our latest projects and transformations",
    };

    // ✅ STEP 4: Map projects to gallery cards format with slug for navigation
    const projects = projectsJson?.data || [];
    const galleryCards = projects.map((project: any) => ({
      id: project.id,
      title: project.title,
      description: project.description || project.shortDescription,
      slug: project.slug, // ✅ Add slug for navigation
      backgroundImage: project.mainImage?.url
        ? getAssetUrl(project.mainImage.url)
        : null,
      category: {
        name: project.projectCategory || 'Project'
      }
    }));

    // ✅ STEP 5: Extract pagination metadata
    const pagination = projectsJson?.meta?.pagination || {
      page: 1,
      pageSize: limit,
      pageCount: 1,
      total: projects.length,
    };



    return {
      projectsHeading: bannerData,
      galleryCards: galleryCards,
      pagination: pagination,
    };

  } catch (error) {
    console.error("Error fetching projects data:", error);
    throw error;
  }
}

export async function getCatalogueBySlug({ locale, category }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const url = `${apiURL}/catalogues?locale=${locale}&filters[category][slug][$eq]=${category}&populate=*`;
  const res = await authenticatedFetch(url);

  if (!res.ok) {
    throw new Error("Failed to fetch catalogue");
  }

  const data = await res.json();
  const assetURL = apiURL.replace(/\/api\/?$/, "");
  const transformedCollections = data?.data?.map((item: any) => {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      features: item.KeyFeatures?.map((kf: any) => kf.option) || [],
      image: item.thumbnail
        ? assetURL + item.thumbnail.url
        : "/placeholder.jpg", // fallback image
      fileUrl: item.file?.url ? assetURL + item.file.url : null,
    };
  });
  return transformedCollections;
}

export async function getAboutUsData(locale: string) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  try {
    const res = await authenticatedFetch(`${apiURL}/pages?${params.toString()}`);

    if (!res.ok) {
      console.error("About Us API failed:", res.status, res.statusText);
      throw new Error("Failed to fetch About Us content");
    }

    const data = await res.json();

    // ✅ Look for about-us section in all pages
    let aboutSection = null;
    if (data?.data?.length > 0) {
      for (const page of data.data) {
        if (page.Sections) {
          aboutSection = page.Sections.find((section: any) =>
            section.__component === "common.about-us"
          );
          if (aboutSection) {
            break;
          }
        }
      }
    }

    if (!aboutSection) {
      // ✅ Return default data instead of null
      return {
        title: "About",
        subTitle: "Us",
        description: "Learn more about our company and mission.",
        image: "/img.jpg", // Use existing image
      };
    }

    const headingData = aboutSection.heading?.[0] || {};
    const title = headingData.title || "About";
    const subTitle = headingData.subTitle || "Us";
    const description = headingData.description || "Learn more about our company and mission.";

    const image = aboutSection.backgroundImage?.url
      ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${aboutSection.backgroundImage.url}`
      : "/img.jpg"; // Use existing image

    return {
      title,
      subTitle,
      description,
      image,
    };
  } catch (error) {
    console.error("Error in getAboutUsData:", error);
    // ✅ Return default data on error instead of throwing
    return {
      title: "About",
      subTitle: "Us",
      description: "Learn more about our company and mission.",
      image: "/img.jpg", // Use existing image
    };
  }
}

export async function getCollectionData({ locale }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  const res = await authenticatedFetch(`${apiURL}/pages?${params.toString()}`);

  if (!res.ok) throw new Error("Failed to fetch Growth content");

  const data = await res.json();

  const collectionSectionDetails = data?.data?.[0]?.Sections?.find(
    (section: any) => section.__component === "common.collections-section"
  );

  if (!collectionSectionDetails) return null;

  const {
    id: sectionId,
    CollectionComponent: {
      id: collectionComponentId,
      title,
      subTitle,
      description,
    } = {},
    backgroundImage: {
      id: bgImageId,
      name,
      url = "",
      alternativeText,
      caption,
      width,
      height,
      formats,
      ext,
      mime,
      size,
    } = {},
    cards = [],
  } = collectionSectionDetails;

  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const assetUrl = `${assetURL}${url}`;

  return {
    sectionId,
    collectionComponent: {
      id: collectionComponentId,
      title,
      subTitle,
      description,
    },
    backgroundImage: {
      id: bgImageId,
      name,
      assetUrl,
      alternativeText,
      caption,
      width,
      height,
      formats,
      ext,
      mime,
      size,
    },
  };
}

export async function getAllCollections(locale: string) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  // 1️⃣ Fetch both collections and pages (with i18n)
  const [collectionsRes] = await Promise.all([
    authenticatedFetch(
      `${apiURL}/collections?locale=${locale}&populate=backgroundImage`
    ),
  ]);

  // 2️⃣ Error handling
  if (!collectionsRes.ok) {
    throw new Error(`Failed to fetch data: ${collectionsRes.statusText}`);
  }

  const collectionsData = await collectionsRes.json();

  // 3️⃣ Extract premium-products section

  // 4️⃣ Normalize collections
  const collections = collectionsData?.data?.map((item: any) => {
    const image = item?.backgroundImage || item?.attributes?.backgroundImage;

    return {
      id: item.id,
      title: item.name || item.attributes?.name,
      slug: item.slug || item.attributes?.slug,
      description: item.description || item.attributes?.description,
      documentId: item.documentId || item.attributes?.documentId,
      createdAt: item.createdAt || item.attributes?.createdAt,
      updatedAt: item.updatedAt || item.attributes?.updatedAt,
      publishedAt: item.publishedAt || item.attributes?.publishedAt,
      backgroundImage: image?.url ? `${assetURL}${image.url}` : null,
      backgroundImageAlt: image?.alternativeText || "",
      backgroundImageName: image?.name || "",
    };
  });

  return {
    collections,
  };
}

export async function getProductById({ locale, id }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  // ✅ FIXED: Use specific populate parameters instead of populate=*
  const params = new URLSearchParams({
    locale: locale,
    "populate[mainImage]": "*",
    "populate[gallery]": "*",
    "populate[backgroundImage]": "*",
    "populate[category]": "*",
    "populate[colors]": "*",
    "populate[sizes]": "*",
    "populate[thickness]": "*",
    "populate[variations][populate][sizes]": "*",
    "populate[variations][populate][colors]": "*",
    "populate[variations][populate][thicknesses]": "*",
    "populate[catalogue][populate][file]": "*",
  });


  const res = await authenticatedFetch(
    `${apiURL}/products/${id}?${params.toString()}`
  );


  if (!res.ok) {
    throw new Error(`Failed to fetch product: ${res.status} ${res.statusText}`);
  }

  const responseData = await res.json();
  const { data } = responseData;

  // ✅ FIXED: Handle both Strapi v4 format and flattened format
  const attrs = data.attributes || data;
  const mainImage = attrs.mainImage?.data?.attributes || attrs.mainImage;
  const backgroundImage = attrs.backgroundImage?.data?.attributes || attrs.backgroundImage;
  const gallery = attrs.gallery?.data || attrs.gallery;
  const category = attrs.category?.data?.attributes || attrs.category;
  const catalogue = attrs.catalogue?.data?.attributes || attrs.catalogue;

  // Process main image with full URLs
  const mainImageWithFullUrls = mainImage ? {
    ...mainImage,
    url: assetURL + mainImage.url,
    formats: Object.fromEntries(
      Object.entries(mainImage.formats || {}).map(([key, format]: [string, any]) => [
        key,
        {
          ...format,
          url: assetURL + format.url,
        },
      ])
    ),
  } : null;

  // Process background image with full URLs
  const backgroundImageWithFullUrls = backgroundImage ? {
    ...backgroundImage,
    url: assetURL + backgroundImage.url,
    formats: Object.fromEntries(
      Object.entries(backgroundImage.formats || {}).map(([key, format]: [string, any]) => [
        key,
        {
          ...format,
          url: assetURL + format.url,
        },
      ])
    ),
  } : null;

  // Process gallery images
  const galleryWithFullUrls = gallery ? gallery.map((img: any) => {
    const imgAttrs = img.attributes || img;
    return {
      ...imgAttrs,
      url: assetURL + imgAttrs.url,
      formats: Object.fromEntries(
        Object.entries(imgAttrs.formats || {}).map(([key, format]: [string, any]) => [
          key,
          {
            ...format,
            url: assetURL + format.url,
          },
        ])
      ),
    };
  }) : [];

  // Process catalogue file
  const updatedCatalogue = catalogue?.file?.data?.attributes
    ? {
        ...catalogue,
        file: {
          ...catalogue.file.data.attributes,
          url: assetURL + catalogue.file.data.attributes.url,
        },
      }
    : catalogue?.file
    ? {
        ...catalogue,
        file: {
          ...catalogue.file,
          url: assetURL + catalogue.file.url,
        },
      }
    : catalogue;

  return {
    id: data.id,
    name: attrs.name,
    slug: attrs.slug,
    description: attrs.description,
    price: attrs.price,
    shortDescription: attrs.shortDescription,
    materialType: attrs.materialType,
    finish: attrs.finish,
    origin: attrs.origin,
    inStock: attrs.inStock,
    stockQuantity: attrs.stockQuantity,
    featured: attrs.featured,
    category,
    variations: attrs.variations,
    mainImage: mainImageWithFullUrls,
    backgroundImage: backgroundImageWithFullUrls,
    gallery: galleryWithFullUrls,
    catalogue: updatedCatalogue,
    colors: attrs.colors,
    sizes: attrs.sizes,
    thickness: attrs.thickness,
  };
}

// ✅ NEW: Function to get product by slug instead of ID
export async function getProductBySlug({ locale, slug }: any) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  // ✅ FIXED: Use slug filter instead of ID
  const params = new URLSearchParams({
    locale: locale,
    "filters[slug][$eq]": slug,
    "populate[mainImage]": "*",
    "populate[gallery]": "*",
    "populate[backgroundImage]": "*",
    "populate[category]": "*",
    "populate[colors]": "*",
    "populate[sizes]": "*",
    "populate[thickness]": "*",
    "populate[variations][populate][sizes]": "*",
    "populate[variations][populate][colors]": "*",
    "populate[variations][populate][thicknesses]": "*",
    "populate[catalogue][populate][file]": "*",
  });

  const res = await authenticatedFetch(
    `${apiURL}/products?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch product: ${res.status} ${res.statusText}`);
  }

  const { data } = await res.json();

  // Return null if no product found
  if (!data || data.length === 0) {
    return null;
  }

  // Use the first result (should be only one with unique slug)
  const productData = data[0];

  // ✅ FIXED: Handle both Strapi v4 format and flattened format
  const attrs = productData.attributes || productData;
  const mainImage = attrs.mainImage?.data?.attributes || attrs.mainImage;
  const backgroundImage = attrs.backgroundImage?.data?.attributes || attrs.backgroundImage;
  const gallery = attrs.gallery?.data || attrs.gallery;
  const category = attrs.category?.data?.attributes || attrs.category;
  const catalogue = attrs.catalogue?.data?.attributes || attrs.catalogue;

  // Process main image with full URLs
  const mainImageWithFullUrls = mainImage ? {
    ...mainImage,
    url: assetURL + mainImage.url,
    formats: Object.fromEntries(
      Object.entries(mainImage.formats || {}).map(([key, format]: [string, any]) => [
        key,
        {
          ...format,
          url: assetURL + format.url,
        },
      ])
    ),
  } : null;

  // Process background image with full URLs
  const backgroundImageWithFullUrls = backgroundImage ? {
    ...backgroundImage,
    url: assetURL + backgroundImage.url,
    formats: Object.fromEntries(
      Object.entries(backgroundImage.formats || {}).map(([key, format]: [string, any]) => [
        key,
        {
          ...format,
          url: assetURL + format.url,
        },
      ])
    ),
  } : null;

  // Process gallery images
  const galleryWithFullUrls = gallery ? gallery.map((img: any) => {
    const imgAttrs = img.attributes || img;
    return {
      ...imgAttrs,
      url: assetURL + imgAttrs.url,
      formats: Object.fromEntries(
        Object.entries(imgAttrs.formats || {}).map(([key, format]: [string, any]) => [
          key,
          {
            ...format,
            url: assetURL + format.url,
          },
        ])
      ),
    };
  }) : [];

  // Process catalogue file
  const updatedCatalogue = catalogue?.file?.data?.attributes
    ? {
        ...catalogue,
        file: {
          ...catalogue.file.data.attributes,
          url: assetURL + catalogue.file.data.attributes.url,
        },
      }
    : catalogue?.file
    ? {
        ...catalogue,
        file: {
          ...catalogue.file,
          url: assetURL + catalogue.file.url,
        },
      }
    : catalogue;

  return {
    id: productData.id,
    name: attrs.name,
    slug: attrs.slug,
    description: attrs.description,
    price: attrs.price,
    shortDescription: attrs.shortDescription,
    materialType: attrs.materialType,
    finish: attrs.finish,
    origin: attrs.origin,
    inStock: attrs.inStock,
    stockQuantity: attrs.stockQuantity,
    featured: attrs.featured,
    category,
    variations: attrs.variations,
    mainImage: mainImageWithFullUrls,
    backgroundImage: backgroundImageWithFullUrls,
    gallery: galleryWithFullUrls,
    catalogue: updatedCatalogue,
    colors: attrs.colors,
    sizes: attrs.sizes,
    thickness: attrs.thickness,
  };
}

export async function getInTouchHeadingData({ locale }: any) {
  const apiURL = process.env.NEXT_PUBLIC_BACKEND_URL; // e.g. "http://127.0.0.1:1337/api"

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  try {
    const res = await authenticatedFetch(
      `${apiURL}/api/pages?${params.toString()}`
    );

    if (!res.ok) {
      console.warn("Failed to fetch pages for get-in-touch data");
      return null;
    }

    const data = await res.json();
    const getInTouchSectionDetails = data?.data?.[0]?.Sections?.find(
      (section: any) => section.__component === "common.get-in-touch"
    );

    return getInTouchSectionDetails || null;
  } catch (error) {
    console.error("Error fetching get-in-touch heading data:", error);
    return null;
  }
}

export async function getCatalogueHeadingData({ locale }: any) {
  const apiURL = process.env.NEXT_PUBLIC_BACKEND_URL; // e.g. "http://127.0.0.1:1337/api"

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  const res = await authenticatedFetch(
    `${apiURL}/api/pages?${params.toString()}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch Catalogue heading content");
  }

  const data = await res.json();

  const catalogueSectionDetails = data?.data?.[0]?.Sections?.find(
    (section: any) => section.__component === "common.catalogue-heading"
  );

  if (!catalogueSectionDetails) return null;

  const {
    id: sectionId,
    catalogueHeading: [
      { id: headingId, title = "", subTitle = "", description = "" } = {},
    ] = [],
  } = catalogueSectionDetails;

  return {
    sectionId,
    heading: {
      id: headingId,
      title,
      subTitle,
      description,
    },
  };
}

export async function getImpressumData({ locale }: any) {
  const apiURL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const res = await authenticatedFetch(
    `${apiURL}/api/impressum?populate[impressumContactDetails]=*&locale=${locale}`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch direct contact content");
  }

  const data = await res.json();
  return data;
}

// ✅ NEW: Get project catalogue data by slug with filtering and pagination
export async function getProjectCatalogueBySlug({
  locale,
  slug,
  category = null,
  page = 1,
  limit = 20
}: {
  locale: string;
  slug: string;
  category?: string | null;
  page?: number;
  limit?: number;
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

  // ✅ STEP 1: Get project data with all projectImages and linkedProducts
  const projectParams = new URLSearchParams({
    locale: locale,
    "filters[slug][$eq]": slug,
    "populate[mainImage]": "*",
    "populate[projectImages][populate][linkedProducts][populate][mainImage]": "*",
    "populate[projectImages][populate][linkedProducts][populate][category]": "*",
    "populate[projectImages][populate][customImage]": "*",
    "populate[projectImages][populate][customCategory]": "*",
  });

  try {
    const projectRes = await authenticatedFetch(
      `${apiURL}/projects?${projectParams.toString()}`
    );

    if (!projectRes?.ok) {
      throw new Error("Failed to fetch project data");
    }

    const projectJson = await projectRes.json();
    const project = projectJson?.data?.[0];

    if (!project) {
      throw new Error("Project not found");
    }



    // ✅ STEP 2: Extract and process all images from projectImages
    const projectImages = project.projectImages || [];
    let allImages: any[] = [];

    projectImages.forEach((projectImage: any) => {
      // Add linked products with their main images
      if (projectImage.linkedProducts?.length > 0) {
        projectImage.linkedProducts.forEach((product: any) => {
          if (product.mainImage) {
            allImages.push({
              id: product.id,
              type: 'product',
              title: product.name || product.title, // ✅ Use 'name' field which is the actual product name
              slug: product.slug,
              image: product.mainImage,
              category: product.category,
              productId: product.id,
              documentId: product.documentId,
            });
          }
        });
      }

      // Add custom images
      if (projectImage.customImage) {
        allImages.push({
          id: `custom-${projectImage.id}`,
          type: 'custom',
          title: projectImage.customImage.name || 'Custom Image',
          image: projectImage.customImage,
          category: projectImage.customCategory,
          customImageId: projectImage.id,
        });
      }
    });

    // ✅ STEP 3: Apply category filtering
    if (category && category !== 'all') {
      allImages = allImages.filter((image) => {
        if (image.type === 'product') {
          return image.category?.slug === category;
        } else if (image.type === 'custom') {
          return image.category?.slug === category;
        }
        return false;
      });
    }

    // ✅ STEP 4: Apply pagination
    const total = allImages.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedImages = allImages.slice(startIndex, endIndex);

    // ✅ STEP 5: Calculate pagination metadata
    const pagination = {
      page,
      pageSize: limit,
      pageCount: Math.ceil(total / limit),
      total,
    };

    return {
      project: {
        id: project.id,
        documentId: project.documentId,
        title: project.title,
        slug: project.slug,
        description: project.description,
        mainImage: project.mainImage,
      },
      images: paginatedImages,
      pagination,
      total,
    };

  } catch (error) {
    console.error("Error fetching project catalogue data:", error);
    throw error;
  }
}

export async function getDirectContactData({ locale }: any) {
  const apiURL = process.env.NEXT_PUBLIC_BACKEND_URL;

  const params = new URLSearchParams({
    locale: locale,
    "populate[Sections][populate]": "*",
  });

  try {
    // First fetch - get pages data
    const res = await authenticatedFetch(
      `${apiURL}/api/pages?${params.toString()}`
    );

    if (!res.ok) {
      console.warn("Failed to fetch pages for direct contact data");
      return null;
    }

    const data = await res.json();

    const directSection = data?.data?.[0]?.Sections?.find(
      (section: any) => section.__component === "common.direct-contact"
    );

    if (!directSection) {
      console.warn("No direct-contact section found in pages");
      return null;
    }

    const {
      id: sectionId,
      directContactComponentHeading: {
        id: headingId,
        title = "",
        subTitle = "",
        description = "",
      } = {},
    } = directSection;

    // Second fetch - get contact details
    try {
      const contactRes = await authenticatedFetch(
        `${apiURL}/api/contact?populate[contactDetails][populate]=icon`
      );

      if (!contactRes.ok) {
        console.warn("Failed to fetch contact details, using section data only");
        return {
          sectionId,
          heading: {
            id: headingId,
            title,
            subTitle,
            description,
          },
          contactCards: [],
        };
      }

      const contactData = await contactRes.json();
      const contactCards = contactData?.data?.contactDetails || [];

      return {
        sectionId,
        heading: {
          id: headingId,
          title,
          subTitle,
          description,
        },
        contactCards,
      };
    } catch (contactError) {
      console.error("Error fetching contact details:", contactError);
      return {
        sectionId,
        heading: {
          id: headingId,
          title,
          subTitle,
          description,
        },
        contactCards: [],
      };
    }
  } catch (error) {
    console.error("Error fetching direct contact data:", error);
    return null;
  }
}

// New API functions based on updated content types

// Get all products with error handling
export async function getAllProductsWithFilters({
  locale,
  category,
  filters = {},
}: {
  locale: string;
  category?: string;
  filters?: {
    colors?: string[];
    sizes?: string[];
    thicknesses?: string[];
  };
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  let url = `${apiURL}/products?locale=${locale}&populate=*`;

  // Add category filter
  if (category) {
    url += `&filters[category][slug][$eq]=${category}`;
  }

  // Add other filters
  if (filters.colors?.length) {
    url += `&filters[variations][colors][$in]=${filters.colors.join(",")}`;
  }
  if (filters.sizes?.length) {
    url += `&filters[variations][sizes][$in]=${filters.sizes.join(",")}`;
  }
  if (filters.thicknesses?.length) {
    url += `&filters[variations][thicknesses][$in]=${filters.thicknesses.join(
      ","
    )}`;
  }

  return await safeApiCall(
    () => authenticatedFetch(url),
    [],
    "Failed to fetch products"
  )
    .then((data: any[]) => {
      return data.map((item: any) => ({
        id: item.id,
        name: item.name || "",
        slug: item.slug || "",
        description: item.description || "",
        shortDescription: item.shortDescription || "",
        materialType: item.materialType || "",
        price: item.price || 0,
        priceUnit: item.priceUnit || "",
        inStock: item.inStock || false,
        featured: item.featured || false,
        dimensions: item.dimensions || "",
        weight: item.weight || 0,
        thickness: item.thickness || "",
        finish: item.finish || "",
        origin: item.origin || "",
        mainImage: item.mainImage?.url
          ? `${assetURL}${item.mainImage.url}`
          : null,
        gallery:
          item.gallery?.map((img: any) => ({
            ...img,
            url: img.url ? `${assetURL}${img.url}` : null,
          })) || [],
        category: item.category || null,
        variations: item.variations || {},
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
      }));
    })
    .catch(() => []);
}

// Get all project showcases
export async function getAllProjectShowcases({ locale }: { locale: string }) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  return await safeApiCall(
    () =>
      authenticatedFetch(
        `${apiURL}/project-showcases?locale=${locale}&populate=*`
      ),
    [],
    "Failed to fetch project showcases"
  )
    .then((data: any[]) => {
      return data.map((item: any) => ({
        id: item.id,
        title: item.title || "",
        slug: item.slug || "",
        description: item.description || "",
        shortDescription: item.shortDescription || "",
        location: item.location || "",
        architect: item.architect || "",
        contractor: item.contractor || "",
        completionDate: item.completionDate || "",
        projectSize: item.projectSize || "",
        projectCategory: item.projectCategory || "",
        heroImage: item.heroImage?.url
          ? `${assetURL}${item.heroImage.url}`
          : null,
        beforeImage: item.beforeImage?.url
          ? `${assetURL}${item.beforeImage.url}`
          : null,
        afterImage: item.afterImage?.url
          ? `${assetURL}${item.afterImage.url}`
          : null,
        featured: item.featured || false,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
      }));
    })
    .catch(() => []);
}

// Get project showcase by slug
export async function getProjectShowcaseBySlug({
  locale,
  slug,
}: {
  locale: string;
  slug: string;
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  return await safeApiCall(
    () =>
      authenticatedFetch(
        `${apiURL}/project-showcases?locale=${locale}&filters[slug][$eq]=${slug}&populate=*`
      ),
    [],
    "Failed to fetch project showcase"
  )
    .then((data: any[]) => {
      if (!data.length) return null;

      const item = data[0];
      return {
        id: item.id,
        title: item.title || "",
        slug: item.slug || "",
        description: item.description || "",
        shortDescription: item.shortDescription || "",
        location: item.location || "",
        architect: item.architect || "",
        contractor: item.contractor || "",
        completionDate: item.completionDate || "",
        projectSize: item.projectSize || "",
        projectCategory: item.projectCategory || "",
        heroImage: item.heroImage?.url
          ? `${assetURL}${item.heroImage.url}`
          : null,
        beforeImage: item.beforeImage?.url
          ? `${assetURL}${item.beforeImage.url}`
          : null,
        afterImage: item.afterImage?.url
          ? `${assetURL}${item.afterImage.url}`
          : null,
        featured: item.featured || false,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
      };
    })
    .catch(() => null);
}

// Get project images for a specific project
export async function getProjectImages({
  projectId,
  category,
}: {
  projectId?: number;
  category?: string;
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  let url = `${apiURL}/project-images?populate=*`;

  if (projectId) {
    url += `&filters[projectShowcase][id][$eq]=${projectId}`;
  }

  if (category) {
    url += `&filters[customCategory][slug][$eq]=${category}`;
  }

  return await safeApiCall(
    () => authenticatedFetch(url),
    [],
    "Failed to fetch project images"
  )
    .then((data: any[]) => {
      return data.map((item: any) => ({
        id: item.id,
        imageType: item.imageType || "custom_image",
        customImage: item.customImage?.url
          ? `${assetURL}${item.customImage.url}`
          : null,
        linkedProducts: item.linkedProducts || [],
        customCategory: item.customCategory || null,
        projectShowcase: item.projectShowcase || null,
        sortOrder: item.sortOrder || 0,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        publishedAt: item.publishedAt,
      }));
    })
    .catch(() => []);
}

// Get discover our story content
export async function getDiscoverOurStoryData({ locale }: { locale: string }) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  return await safeApiCall(
    () =>
      authenticatedFetch(
        `${apiURL}/discover-our-story?locale=${locale}&populate=*`
      ),
    null,
    "Failed to fetch discover our story data"
  )
    .then((data: any) => {
      if (!data) return null;

      return {
        id: data.id,
        heroTitle: data.heroTitle || "",
        heroSubtitle: data.heroSubtitle || "",
        heroImage: data.heroImage?.url
          ? `${assetURL}${data.heroImage.url}`
          : null,
        storyTitle: data.storyTitle || "",
        storyContent: data.storyContent || "",
        missionTitle: data.missionTitle || "",
        missionContent: data.missionContent || "",
        valuesTitle: data.valuesTitle || "",
        valuesContent: data.valuesContent || "",
        teamTitle: data.teamTitle || "",
        teamContent: data.teamContent || "",
        galleryImages:
          data.galleryImages?.map((img: any) => ({
            ...img,
            url: img.url ? `${assetURL}${img.url}` : null,
          })) || [],
        yearsInBusiness: data.yearsInBusiness || 0,
        projectsCompleted: data.projectsCompleted || 0,
        happyClients: data.happyClients || 0,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        publishedAt: data.publishedAt,
      };
    })
    .catch(() => null);
}
