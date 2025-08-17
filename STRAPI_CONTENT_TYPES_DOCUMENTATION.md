# 🏗️ Strapi Content Types Documentation
## Complete API Reference for Next.js Frontend

This document outlines all content types, fields, and API endpoints for the materials website backend.

---

## 📋 **Content Types Overview**

| Content Type | API Endpoint | Purpose |
|--------------|--------------|---------|
| Category | `/api/categories` | Product categorization (Natural Stones, Premium Ceramics, Architectural Bricks) |
| Material Product | `/api/products` | Individual products with specifications and images |
| Collection | `/api/collections` | Product collections/series |
| Project Showcase | `/api/project-showcases` | Completed projects with images |
| Project Images | `/api/project-images` | Individual project images with product links |
| Discover Our Story | `/api/discover-our-story` | Company story content |
| Quote Request | `/api/quote-requests` | Customer quote submissions |
| Send Message | `/api/send-messages` | Contact form submissions |

---

## 🏷️ **1. CATEGORY**

**API Endpoint:** `/api/categories`

### **Fields:**
```typescript
interface Category {
  id: number;
  name: string;                    // Category name (localized)
  slug: string;                    // URL-friendly identifier
  description?: string;            // Category description (localized)
  image?: Media;                   // Category hero image
  icon?: Media;                    // Category icon
  featured: boolean;               // Show on homepage
  sortOrder: number;               // Display order
  seoTitle?: string;               // SEO meta title (localized)
  seoDescription?: string;         // SEO meta description (localized)
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
  localizations: Category[];
}
```

### **API Examples:**
```bash
# Get all categories
GET /api/categories?populate=*

# Get single category with products
GET /api/categories/1?populate[products][populate]=*

# Get categories by locale
GET /api/categories?locale=de&populate=*
```

---

## 🧱 **2. MATERIAL PRODUCT**

**API Endpoint:** `/api/products`

### **Fields:**
```typescript
interface Product {
  id: number;
  name: string;                    // Product name (localized)
  slug: string;                    // URL-friendly identifier
  description?: string;            // Rich text description (localized)
  shortDescription?: string;       // Brief description (localized)
  materialType: 'marble' | 'granite' | 'limestone' | 'travertine' | 
                'porcelain' | 'ceramic' | 'mosaic' | 
                'brick' | 'clinker' | 'facing_brick';
  
  // Pricing & Availability
  price?: number;                  // Price per unit
  priceUnit?: string;              // Unit (m², piece, etc.)
  inStock: boolean;                // Availability status
  featured: boolean;               // Featured product
  
  // Specifications
  dimensions?: string;             // Product dimensions
  weight?: number;                 // Weight in kg
  thickness?: string;              // Thickness options
  finish?: string;                 // Surface finish
  origin?: string;                 // Country of origin
  
  // Technical Properties
  waterAbsorption?: number;        // Water absorption %
  frostResistance: boolean;        // Frost resistant
  slipResistance?: string;         // Slip resistance rating
  
  // Media
  mainImage?: Media;               // Primary product image
  gallery?: Media[];               // Additional images
  technicalSheet?: Media;          // PDF technical specifications
  
  // Relations
  category: Category;              // Product category
  collections?: Collection[];      // Associated collections
  
  // SEO
  seoTitle?: string;               // SEO meta title (localized)
  seoDescription?: string;         // SEO meta description (localized)
  
  // Variations
  variations?: {
    colors?: string[];             // Available colors
    sizes?: string[];              // Available sizes
    thicknesses?: string[];        // Available thicknesses
  };
  
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
  localizations: Product[];
}
```

### **API Examples:**
```bash
# Get all products with full data
GET /api/products?populate=*

# Get products by category
GET /api/products?filters[category][slug][$eq]=natural-stones&populate=*

# Get featured products
GET /api/products?filters[featured][$eq]=true&populate=*

# Get single product
GET /api/products/1?populate=*

# Search products
GET /api/products?filters[name][$containsi]=marble&populate=*
```

---

## 📦 **3. COLLECTION**

**API Endpoint:** `/api/collections`

### **Fields:**
```typescript
interface Collection {
  id: number;
  name: string;                    // Collection name (localized)
  slug: string;                    // URL-friendly identifier
  description?: string;            // Collection description (localized)
  heroImage?: Media;               // Collection hero image
  featured: boolean;               // Featured collection
  sortOrder: number;               // Display order
  
  // Relations
  products: Product[];             // Products in this collection
  category?: Category;             // Primary category
  
  // SEO
  seoTitle?: string;               // SEO meta title (localized)
  seoDescription?: string;         // SEO meta description (localized)
  
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
  localizations: Collection[];
}
```

### **API Examples:**
```bash
# Get all collections
GET /api/collections?populate=*

# Get collection with products
GET /api/collections/1?populate[products][populate]=*
```

---

## 🏗️ **4. PROJECT SHOWCASE**

**API Endpoint:** `/api/project-showcases`

### **Fields:**
```typescript
interface ProjectShowcase {
  id: number;
  title: string;                   // Project title (localized)
  slug: string;                    // URL-friendly identifier
  description?: string;            // Project description (localized)
  shortDescription?: string;       // Brief description (localized)
  
  // Project Details
  location?: string;               // Project location
  architect?: string;              // Architect name
  contractor?: string;             // Contractor name
  completionDate?: string;         // Completion date
  projectSize?: string;            // Project size/area
  
  // Project Type
  projectCategory: 'residential' | 'commercial' | 'public' | 'industrial' | 'landscape';
  
  // Media
  heroImage?: Media;               // Main project image
  beforeImage?: Media;             // Before image
  afterImage?: Media;              // After image
  
  // Relations
  projectImages: ProjectImage[];   // Individual project images
  
  // Status
  featured: boolean;               // Featured project
  
  // SEO
  seoTitle?: string;               // SEO meta title (localized)
  seoDescription?: string;         // SEO meta description (localized)
  
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
  localizations: ProjectShowcase[];
}
```

### **API Examples:**
```bash
# Get all projects
GET /api/project-showcases?populate=*

# Get featured projects
GET /api/project-showcases?filters[featured][$eq]=true&populate=*

# Get projects by category
GET /api/project-showcases?filters[projectCategory][$eq]=residential&populate=*
```

---

## 🖼️ **5. PROJECT IMAGES**

**API Endpoint:** `/api/project-images`

### **Fields:**
```typescript
interface ProjectImage {
  id: number;

  // Image Type
  imageType: 'product_links' | 'custom_image';

  // Media
  customImage?: Media;             // Custom uploaded image (when imageType = 'custom_image')

  // Product Links (when imageType = 'product_links')
  linkedProducts: Product[];       // Products featured in this image

  // Custom Category (when imageType = 'custom_image')
  customCategory?: Category;       // Category for custom images

  // Relations
  projectShowcase: ProjectShowcase; // Parent project

  // Metadata
  sortOrder: number;               // Display order within project

  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}
```

### **API Examples:**
```bash
# Get all project images
GET /api/project-images?populate=*

# Get images for specific project
GET /api/project-images?filters[projectShowcase][id][$eq]=1&populate=*

# Get product-linked images
GET /api/project-images?filters[imageType][$eq]=product_links&populate=*
```

---

## 📖 **6. DISCOVER OUR STORY**

**API Endpoint:** `/api/discover-our-story`

### **Fields:**
```typescript
interface DiscoverOurStory {
  id: number;

  // Hero Section
  heroTitle: string;               // Main hero title (localized)
  heroSubtitle?: string;           // Hero subtitle (localized)
  heroImage?: Media;               // Hero background image

  // Story Content
  storyTitle: string;              // Story section title (localized)
  storyContent: string;            // Rich text story content (localized)

  // Mission Section
  missionTitle?: string;           // Mission title (localized)
  missionContent?: string;         // Mission content (localized)

  // Values Section
  valuesTitle?: string;            // Values title (localized)
  valuesContent?: string;          // Values content (localized)

  // Team Section
  teamTitle?: string;              // Team section title (localized)
  teamContent?: string;            // Team description (localized)

  // Media Gallery
  galleryImages?: Media[];         // Company/team images

  // Statistics
  yearsInBusiness?: number;        // Years of experience
  projectsCompleted?: number;      // Number of projects
  happyClients?: number;           // Number of clients

  // SEO
  seoTitle?: string;               // SEO meta title (localized)
  seoDescription?: string;         // SEO meta description (localized)

  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  locale: string;
  localizations: DiscoverOurStory[];
}
```

### **API Examples:**
```bash
# Get story content
GET /api/discover-our-story?populate=*

# Get story by locale
GET /api/discover-our-story?locale=de&populate=*
```

---

## 📝 **7. QUOTE REQUEST**

**API Endpoint:** `/api/quote-requests`

### **Fields:**
```typescript
interface QuoteRequest {
  id: number;

  // Customer Information
  firstName: string;               // Customer first name
  lastName: string;                // Customer last name
  email: string;                   // Customer email
  phone?: string;                  // Customer phone
  company?: string;                // Company name

  // Project Information
  projectType: 'residential' | 'commercial' | 'public' | 'industrial' | 'landscape';
  projectLocation?: string;        // Project location
  projectSize?: string;            // Project size/area
  budget?: string;                 // Budget range
  timeline?: string;               // Project timeline

  // Requirements
  message: string;                 // Detailed requirements
  interestedProducts?: Product[];  // Products of interest
  interestedCategories?: Category[]; // Categories of interest

  // Attachments
  attachments?: Media[];           // Project plans, images, etc.

  // Status
  status: 'new' | 'in_progress' | 'quoted' | 'closed';
  priority: 'low' | 'medium' | 'high';

  // Internal Notes
  internalNotes?: string;          // Staff notes

  createdAt: string;
  updatedAt: string;
}
```

---

## 💬 **8. SEND MESSAGE**

**API Endpoint:** `/api/send-messages`

### **Fields:**
```typescript
interface SendMessage {
  id: number;

  // Contact Information
  name: string;                    // Sender name
  email: string;                   // Sender email
  phone?: string;                  // Sender phone
  subject?: string;                // Message subject

  // Message
  message: string;                 // Message content

  // Type
  messageType: 'general' | 'support' | 'partnership' | 'complaint';

  // Status
  status: 'new' | 'read' | 'replied' | 'closed';

  // Internal
  internalNotes?: string;          // Staff notes

  createdAt: string;
  updatedAt: string;
}
```

---

## 🔧 **API Configuration**

### **Base URL:**
```
http://localhost:1337/api
```

### **Authentication:**
Most endpoints are public for reading. Admin authentication required for:
- Creating/updating content
- Accessing unpublished content
- Managing quote requests and messages

### **Localization:**
All content types support multiple languages:
- English (en) - Default
- German (de)
- French (fr)
- Spanish (es)

### **Common Query Parameters:**
```bash
# Populate relations
?populate=*

# Filter by locale
?locale=de

# Pagination
?pagination[page]=1&pagination[pageSize]=10

# Sorting
?sort=name:asc

# Filtering
?filters[featured][$eq]=true
```

---

## 📱 **Next.js Integration Examples**

### **Fetch Products:**
```typescript
const fetchProducts = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/products?populate=*`);
  const data = await response.json();
  return data.data;
};
```

### **Fetch Categories:**
```typescript
const fetchCategories = async () => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/categories?populate=*`);
  const data = await response.json();
  return data.data;
};
```

### **Submit Quote Request:**
```typescript
const submitQuote = async (quoteData) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL}/api/quote-requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data: quoteData }),
  });
  return response.json();
};
```

---

## 🎯 **Key Features Implemented**

✅ **Multi-language Support** - All content localized
✅ **Rich Media Management** - Images, galleries, PDFs
✅ **SEO Optimization** - Meta titles and descriptions
✅ **Product Categorization** - Flexible category system
✅ **Project Showcase** - Portfolio with product links
✅ **Quote System** - Customer inquiry management
✅ **Contact Forms** - Message handling
✅ **Advanced Filtering** - Category, type, features
✅ **Collection Management** - Product grouping
✅ **Technical Specifications** - Detailed product data

**This documentation provides everything needed for your Next.js frontend integration!** 🚀
