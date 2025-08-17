// 🚀 CLEAN Frontend Query - Application Filter Removed

export async function getProductsByCategorySlug({ categorySlug, locale }) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    "filters[category][slug][$eq]": categorySlug,
    locale: locale,
    publicationState: "preview",
    
    // ✅ CLEAN POPULATE PARAMETERS (Application removed)
    "populate[mainImage]": "*",
    "populate[gallery]": "*", 
    "populate[backgroundImage]": "*",
    "populate[category]": "*",
    "populate[colors]": "*",
    "populate[sizes]": "*",
    "populate[thickness]": "*",
    "populate[dimensions]": "*",
    "populate[technicalSpecs]": "*",
    // ❌ REMOVED: "populate[application]": "*",
    
    // ✅ COMPONENT POPULATIONS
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
  
  const products = json?.data?.map((item) => ({
    id: item.id,
    documentId: item.documentId,
    name: item.name,
    slug: item.slug,
    price: item.price,
    priceUnit: item.priceUnit,
    description: item.description,
    shortDescription: item.shortDescription,
    materialType: item.materialType,
    featured: item.featured,
    inStock: item.inStock,
    stockQuantity: item.stockQuantity,
    origin: item.origin,
    finish: item.finish,
    application: item.application, // ✅ This comes automatically (no populate needed)

    // 🖼️ Images
    mainImage: item.mainImage?.url ? {
      url: item.mainImage.formats?.large?.url ? 
        assetURL + item.mainImage.formats.large.url : 
        assetURL + item.mainImage.url,
      thumbnail: item.mainImage.formats?.thumbnail?.url ? 
        assetURL + item.mainImage.formats.thumbnail.url : 
        assetURL + item.mainImage.url,
      alt: item.mainImage.alternativeText || item.name
    } : null,
    
    gallery: item.gallery?.map(img => ({
      id: img.id,
      url: img.formats?.large?.url ? 
        assetURL + img.formats.large.url : 
        assetURL + img.url,
      thumbnail: img.formats?.thumbnail?.url ? 
        assetURL + img.formats.thumbnail.url : 
        assetURL + img.url,
      alt: img.alternativeText || item.name
    })) || [],

    // 🏷️ Category
    category: item.category?.name,
    categorySlug: item.category?.slug,
    categoryId: item.category?.id,

    // 🎨 Relations
    colors: item.colors?.map(color => ({
      id: color.id,
      name: color.name,
      hexCode: color.hexCode
    })) || [],
    
    sizes: item.sizes?.map(size => ({
      id: size.id,
      name: size.name,
      dimensions: size.dimensions
    })) || [],
    
    thickness: item.thickness?.map(t => ({
      id: t.id,
      value: t.value,
      unit: t.unit
    })) || [],

    // 📐 Components
    dimensions: item.dimensions ? {
      length: item.dimensions.length,
      width: item.dimensions.width,
      height: item.dimensions.height,
      unit: item.dimensions.unit
    } : null,

    technicalSpecs: item.technicalSpecs ? {
      waterAbsorption: item.technicalSpecs.waterAbsorption,
      frostResistance: item.technicalSpecs.frostResistance,
      slipResistance: item.technicalSpecs.slipResistance,
      compressiveStrength: item.technicalSpecs.compressiveStrength,
      flexuralStrength: item.technicalSpecs.flexuralStrength
    } : null,

    // 📋 Variations
    variations: item.variations ? {
      colors: item.variations.colors || [],
      sizes: item.variations.sizes || [],
      thicknesses: item.variations.thicknesses || []
    } : null,

    // 📄 Catalogue
    catalogue: item.catalogue ? {
      id: item.catalogue.id,
      title: item.catalogue.title,
      description: item.catalogue.description,
      fileUrl: item.catalogue.file?.url ? assetURL + item.catalogue.file.url : null,
      fileName: item.catalogue.file?.name,
      fileSize: item.catalogue.file?.size
    } : null,

    // 🔍 SEO
    seoTitle: item.seoTitle,
    seoDescription: item.seoDescription,

    // 📅 Timestamps
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    publishedAt: item.publishedAt
  })) || [];

  return products;
}

// 🧪 For pagination support
export async function getProductsWithPagination({ 
  categorySlug, 
  locale = "en", 
  page = 1, 
  limit = 20,
  colors = null,
  sizes = null,
  thickness = null 
}) {
  const apiURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;
  const assetURL = apiURL.replace(/\/api\/?$/, "");

  const params = new URLSearchParams({
    locale: locale,
    publicationState: "preview",
    
    // Pagination
    "pagination[start]": ((page - 1) * limit).toString(),
    "pagination[limit]": limit.toString(),
    
    // Category filter
    "filters[category][slug][$eq]": categorySlug,
    
    // Optional filters
    ...(colors && { "filters[colors][name][$in]": colors.join(",") }),
    ...(sizes && { "filters[sizes][name][$in]": sizes.join(",") }),
    ...(thickness && { "filters[thickness][value][$in]": thickness.join(",") }),
    
    // Populate (without application)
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
  
  // Process products same as above...
  const products = json?.data?.map((item) => ({
    // ... same mapping as above
    id: item.id,
    name: item.name,
    slug: item.slug,
    price: item.price,
    application: item.application, // ✅ Simple field, no populate needed
    // ... rest of the fields
  })) || [];

  return {
    products,
    pagination: json.meta?.pagination || {
      page: page,
      pageSize: limit,
      pageCount: 1,
      total: products.length
    }
  };
}

// 📋 Usage Examples:

// Basic usage
// const products = await getProductsByCategorySlug({ 
//   categorySlug: "natural-stones", 
//   locale: "en" 
// });

// With pagination and filters
// const result = await getProductsWithPagination({
//   categorySlug: "natural-stones",
//   locale: "en",
//   page: 1,
//   limit: 20,
//   colors: ["Red", "Blue"],
//   sizes: ["Large", "Medium"]
// });
// console.log(result.products);
// console.log(result.pagination);
