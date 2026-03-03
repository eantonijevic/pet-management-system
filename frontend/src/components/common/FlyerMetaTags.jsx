import { Helmet } from 'react-helmet-async';

/**
 * Flyer Meta Tags Component
 * Generates Open Graph and Twitter Card meta tags for social sharing
 */
const FlyerMetaTags = ({ flyer }) => {
  if (!flyer) return null;

  // Build title
  const title = flyer.title || 'Pet Flyer';
  
  // Build description
  const typeText = flyer.type === 'LOST' ? 'Lost Pet' : 'Pet for Adoption';
  const petInfo = flyer.breed 
    ? `${flyer.breed} ${flyer.petType}` 
    : flyer.petType || 'Pet';
  const description = `${typeText}: ${petInfo} in ${flyer.location || 'Unknown location'}. ${flyer.description ? flyer.description.substring(0, 150) : ''}`;
  
  // Get image URL
  const getImageUrl = (path) => {
    if (!path) return null;
    // Handle data URIs, blob URLs, and external URLs
    if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path;
    return `http://localhost:8080${path}`;
  };

  const imageUrl = flyer.imageUrls && flyer.imageUrls.length > 0
    ? getImageUrl(flyer.imageUrls[0])
    : 'http://localhost:5173/pet-placeholder.png'; // Fallback image

  // Current page URL
  const url = window.location.href;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title} - Pet Management System</title>
      <meta name="description" content={description} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="Pet Management System" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Additional Info */}
      {flyer.contactEmail && (
        <meta name="contact" content={flyer.contactEmail} />
      )}
    </Helmet>
  );
};

export default FlyerMetaTags;
