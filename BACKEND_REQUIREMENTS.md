# Backend Requirements for Get In Touch Page

## Overview
The Get In Touch page is currently failing because several backend components and content types are missing from your Strapi CMS. I've updated the frontend to handle missing data gracefully with fallbacks, but you'll need to add the following to your Strapi backend for full functionality.

## ✅ What's Already Working
- `/api/request-form` - ✅ Working
- `/api/categories` - ✅ Working  
- `/api/pages` - ✅ Working (but missing get-in-touch sections)

## ❌ What's Missing in Backend

### 1. Component: `common.get-in-touch`
**Location:** Components → Common → Get In Touch

**Fields:**
```json
{
  "displayName": "Get In Touch",
  "category": "common",
  "fields": {
    "title": {
      "type": "string",
      "required": true
    },
    "subTitle": {
      "type": "string", 
      "required": true
    },
    "description": {
      "type": "richtext",
      "required": false
    }
  }
}
```

### 2. Component: `common.direct-contact`
**Location:** Components → Common → Direct Contact

**Fields:**
```json
{
  "displayName": "Direct Contact",
  "category": "common",
  "fields": {
    "directContactComponentHeading": {
      "type": "component",
      "component": "common.heading",
      "required": true
    }
  }
}
```

### 3. Component: `common.heading` (if not exists)
**Location:** Components → Common → Heading

**Fields:**
```json
{
  "displayName": "Heading",
  "category": "common", 
  "fields": {
    "title": {
      "type": "string",
      "required": true
    },
    "subTitle": {
      "type": "string",
      "required": true
    },
    "description": {
      "type": "richtext",
      "required": false
    }
  }
}
```

### 4. Collection Type: `contact`
**Location:** Collection Types → Contact

**Settings:**
- API ID: `contact`
- Display name: `Contact`

**Fields:**
```json
{
  "displayName": "Contact",
  "singularName": "contact",
  "pluralName": "contacts",
  "fields": {
    "contactDetails": {
      "type": "component",
      "repeatable": true,
      "component": "common.contact-detail",
      "required": false
    }
  }
}
```

### 5. Component: `common.contact-detail`
**Location:** Components → Common → Contact Detail

**Fields:**
```json
{
  "displayName": "Contact Detail",
  "category": "common",
  "fields": {
    "icon": {
      "type": "media",
      "multiple": false,
      "required": false,
      "allowedTypes": ["images"]
    },
    "title": {
      "type": "string",
      "required": true
    },
    "description": {
      "type": "text",
      "required": true
    },
    "link": {
      "type": "string",
      "required": false
    }
  }
}
```

## 📝 Content Setup Instructions

### Step 1: Create Components
1. Go to Strapi Admin → Content-Type Builder
2. Create the components listed above in order:
   - `common.heading` (if not exists)
   - `common.contact-detail`
   - `common.get-in-touch`
   - `common.direct-contact`

### Step 2: Create Contact Collection
1. Create the `contact` collection type
2. Add the `contactDetails` field with the contact-detail component

### Step 3: Add Sections to Pages
1. Go to Content Manager → Pages
2. Edit your existing page or create a new "Get In Touch" page
3. Add these sections to the Sections field:
   - Add `common.get-in-touch` section
   - Add `common.direct-contact` section

### Step 4: Create Contact Data
1. Go to Content Manager → Contact
2. Create a new contact entry
3. Add contact details (email, phone, address, etc.)

## 🎯 Expected Data Structure

### Get In Touch Section:
```json
{
  "__component": "common.get-in-touch",
  "title": "Get In",
  "subTitle": "Touch", 
  "description": "We'd love to hear from you..."
}
```

### Direct Contact Section:
```json
{
  "__component": "common.direct-contact",
  "directContactComponentHeading": {
    "title": "Direct",
    "subTitle": "Contact",
    "description": "Get in touch with us directly..."
  }
}
```

### Contact Data:
```json
{
  "contactDetails": [
    {
      "icon": { "url": "/uploads/email-icon.png" },
      "title": "Email",
      "description": "info@steinmarine.de",
      "link": "mailto:info@steinmarine.de"
    },
    {
      "icon": { "url": "/uploads/phone-icon.png" },
      "title": "Phone", 
      "description": "+49 (0) 123 456 789",
      "link": "tel:+491234567890"
    }
  ]
}
```

## ✅ Frontend Changes Made

I've already updated the frontend to:
- ✅ Handle missing API data gracefully
- ✅ Provide fallback content when backend data is unavailable
- ✅ Fix parameter inconsistencies in API calls
- ✅ Add proper error handling and logging
- ✅ Remove duplicate API calls

The page will now load without errors even when backend data is missing, showing fallback content until you set up the backend properly.

## 🚀 Testing

Once you've set up the backend:
1. The page should load with your custom content
2. Check browser console for any remaining API errors
3. Verify all sections display correctly
4. Test the contact form functionality

## 📞 Support

If you need help setting up any of these components in Strapi, let me know and I can provide more detailed step-by-step instructions.
