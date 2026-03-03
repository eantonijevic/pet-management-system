import { Facebook, Twitter, Share2 } from 'lucide-react';

/**
 * Social media share buttons component
 * @param {Object} props
 * @param {string} props.url - The URL to share (defaults to current page)
 * @param {string} props.title - The title/text to share
 * @param {string} props.description - Additional description
 * @param {string[]} props.hashtags - Array of hashtags (without #)
 * @param {boolean} props.showTitle - Whether to show the section title
 * @param {string} props.className - Additional CSS classes
 */
const SocialShareButtons = ({ 
  url = window.location.href,
  title = '',
  description = '',
  hashtags = [],
  showTitle = true,
  className = ''
}) => {
  // Encode URL
  const encodedUrl = encodeURIComponent(url);
  
  // Build share text
  const shareText = description ? `${title} - ${description}` : title;
  const encodedText = encodeURIComponent(shareText);
  
  // Build hashtags string
  const hashtagString = hashtags.length > 0 ? hashtags.join(',') : '';
  
  // Generate share URLs
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}${hashtagString ? `&hashtags=${hashtagString}` : ''}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  
  return (
    <div className={className}>
      {showTitle && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          <Share2 className="w-5 h-5 inline mr-2" />
          Share This
        </h3>
      )}
      <div className="space-y-2">
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-4 h-4 mr-2" />
          Share on Facebook
        </a>
        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-4 h-4 mr-2" />
          Share on Twitter
        </a>
      </div>
    </div>
  );
};

export default SocialShareButtons;
