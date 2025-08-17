import React from 'react';

// Generic loading spinner
export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({ 
  size = 'md', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 ${sizeClasses[size]} ${className}`} />
  );
};

// Loading skeleton for content sections
export const ContentSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="space-y-4">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
    </div>
  </div>
);

// Loading skeleton for cards
export const CardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="bg-gray-200 rounded-lg h-48 mb-4"></div>
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>
  </div>
);

// Loading skeleton for hero sections
export const HeroSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse ${className}`}>
    <div className="bg-gray-200 rounded-lg h-96 flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="h-8 bg-gray-300 rounded w-64 mx-auto"></div>
        <div className="h-4 bg-gray-300 rounded w-48 mx-auto"></div>
        <div className="h-10 bg-gray-300 rounded w-32 mx-auto"></div>
      </div>
    </div>
  </div>
);

// Loading skeleton for product grids
export const ProductGridSkeleton: React.FC<{ count?: number; className?: string }> = ({ 
  count = 6, 
  className = '' 
}) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <CardSkeleton key={index} />
    ))}
  </div>
);

// Loading skeleton for project gallery
export const GallerySkeleton: React.FC<{ count?: number; className?: string }> = ({ 
  count = 8, 
  className = '' 
}) => (
  <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="animate-pulse">
        <div className="bg-gray-200 rounded-lg aspect-square"></div>
      </div>
    ))}
  </div>
);

// Full page loading component
export const PageLoading: React.FC<{ message?: string }> = ({ 
  message = 'Loading...' 
}) => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <LoadingSpinner size="lg" className="mx-auto mb-4" />
      <p className="text-gray-600 text-lg">{message}</p>
    </div>
  </div>
);

// Section loading component
export const SectionLoading: React.FC<{ 
  height?: string; 
  message?: string; 
  className?: string;
}> = ({ 
  height = 'h-64', 
  message = 'Loading content...', 
  className = '' 
}) => (
  <div className={`${height} flex items-center justify-center ${className}`}>
    <div className="text-center">
      <LoadingSpinner className="mx-auto mb-2" />
      <p className="text-gray-500 text-sm">{message}</p>
    </div>
  </div>
);

// Button loading state
export const ButtonLoading: React.FC<{ 
  children: React.ReactNode; 
  loading?: boolean; 
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
}> = ({ 
  children, 
  loading = false, 
  className = '', 
  disabled = false,
  onClick 
}) => (
  <button
    onClick={onClick}
    disabled={disabled || loading}
    className={`relative ${className} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {loading && (
      <div className="absolute inset-0 flex items-center justify-center">
        <LoadingSpinner size="sm" />
      </div>
    )}
    <span className={loading ? 'opacity-0' : 'opacity-100'}>
      {children}
    </span>
  </button>
);

// Image loading placeholder
export const ImagePlaceholder: React.FC<{ 
  className?: string; 
  aspectRatio?: string;
}> = ({ 
  className = '', 
  aspectRatio = 'aspect-video' 
}) => (
  <div className={`bg-gray-200 rounded-lg ${aspectRatio} flex items-center justify-center ${className}`}>
    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  </div>
);

export default {
  LoadingSpinner,
  ContentSkeleton,
  CardSkeleton,
  HeroSkeleton,
  ProductGridSkeleton,
  GallerySkeleton,
  PageLoading,
  SectionLoading,
  ButtonLoading,
  ImagePlaceholder,
};
