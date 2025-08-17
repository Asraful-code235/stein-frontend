import { NextRequest, NextResponse } from 'next/server';

// Server-side authenticated fetch function
function createServerAuthenticatedFetch() {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  // Add authorization header if token is available (server-side only)
  if (process.env.STRAPI_API_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.STRAPI_API_TOKEN}`;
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

const serverAuthenticatedFetch = createServerAuthenticatedFetch();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Extract parameters from the request
    const locale = searchParams.get('locale') || 'en';
    const category = searchParams.get('category');
    const colors = searchParams.get('colors')?.split(',').filter(Boolean) || [];
    const sizes = searchParams.get('sizes')?.split(',').filter(Boolean) || [];
    const thickness = searchParams.get('thickness')?.split(',').filter(Boolean) || [];
    const collection = searchParams.get('collection')?.split(',').filter(Boolean) || [];

    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const start = (page - 1) * limit;

    const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

    // ✅ FIXED: URL construction following CLEAN_FRONTEND_QUERY.js structure
    const params = new URLSearchParams({
      locale: locale,
      "pagination[start]": start.toString(),
      "pagination[limit]": limit.toString(),

      // Category filter
      ...(category && {
        "filters[category][slug][$eq]": category
      }),

      // ✅ FIXED: Color filter (direct colors, not variations.colors)
      ...(colors.length > 0 && {
        "filters[colors][value][$in]": colors.join(",")
      }),

      // ✅ FIXED: Size filter (direct sizes, not variations.sizes)
      ...(sizes.length > 0 && {
        "filters[sizes][size][$in]": sizes.join(",")
      }),

      // ✅ FIXED: Thickness filter (direct thickness, not variations.thickness)
      ...(thickness.length > 0 && {
        "filters[thickness][value][$in]": thickness.join(",")
      }),

      // Collection filter
      ...(collection.length > 0 && {
        "filters[category][name][$in]": collection.join(",")
      }),

      // Populate parameters
      "populate[mainImage]": "*",
      "populate[gallery]": "*",
      "populate[category]": "*",
      "populate[colors]": "*",
      "populate[sizes]": "*",
      "populate[thickness]": "*",
      "populate[catalogue][populate][file]": "*",
    });

    const fullUrl = `${apiURL}/products?${params.toString()}`;

    console.log('API URL:', fullUrl);

    const res = await serverAuthenticatedFetch(fullUrl);

    if (!res.ok) {
      console.error('API Error:', res.status, res.statusText);
      return NextResponse.json(
        { error: 'Failed to fetch filtered products', status: res.status },
        { status: res.status }
      );
    }

    const json = await res.json();

    // Process the data to match frontend expectations
    const assetURL = apiURL.replace(/\/api\/?$/, "");
    const processedProducts = json?.data?.map((item: any) => {
      // Handle both Strapi v4 format and flattened format
      const attrs = item.attributes || item;
      const mainImage = attrs.mainImage?.data?.attributes || attrs.mainImage;
      const backgroundImage = attrs.backgroundImage?.data?.attributes || attrs.backgroundImage;
      const category = attrs.category?.data?.attributes || attrs.category;

      // ✅ FIXED: Process direct color/size/thickness fields (not variations)
      const colors = attrs.colors ? (Array.isArray(attrs.colors) ?
        attrs.colors.map((c: any) => c.value || c.name || c) :
        [attrs.colors.value || attrs.colors.name || attrs.colors]
      ).filter(Boolean) : [];

      const sizes = attrs.sizes ? (Array.isArray(attrs.sizes) ?
        attrs.sizes.map((s: any) => s.size || s.value || s.name || s) :
        [attrs.sizes.size || attrs.sizes.value || attrs.sizes.name || attrs.sizes]
      ).filter(Boolean) : [];

      const thicknesses = attrs.thickness ? (Array.isArray(attrs.thickness) ?
        attrs.thickness.map((t: any) => t.value || t.name || t) :
        [attrs.thickness.value || attrs.thickness.name || attrs.thickness]
      ).filter(Boolean) : [];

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

        // Add filter fields (following CLEAN_FRONTEND_QUERY.js structure)
        colors: [...new Set(colors)], // Remove duplicates
        sizes: [...new Set(sizes)],
        thickness: [...new Set(thicknesses)],
        materialType: attrs.materialType,
        finish: attrs.finish,
        origin: attrs.origin,
        inStock: attrs.inStock,
        featured: attrs.featured,
        variations: attrs.variations,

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

    // Prepare pagination metadata
    const pagination = json?.meta?.pagination || {};
    const response = {
      data: processedProducts,
      pagination: {
        page,
        limit,
        total: pagination.total || processedProducts.length,
        pageCount: Math.ceil((pagination.total || processedProducts.length) / limit),
        hasNextPage: page < Math.ceil((pagination.total || processedProducts.length) / limit),
        hasPrevPage: page > 1,
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
