import { useState } from 'react';
import { Facebook, Twitter, Copy, Check, X } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

/**
 * Flyer Share Modal - Better UX for sharing flyers
 * Shows shareable text that users can copy, especially useful for localhost
 */
const FlyerShareModal = ({ isOpen, onClose, shareData }) => {
  const [copied, setCopied] = useState(false);

  if (!shareData) return null;

  const { url, title, description, hashtags = [] } = shareData;

  // Generate share text
  const shareText = `${title}\n\n${description}\n\n${url}\n\n${hashtags.map(tag => `#${tag}`).join(' ')}`;
  
  // Generate Twitter URL
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} - ${description}`);
  const hashtagString = hashtags.join(',');
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}${hashtagString ? `&hashtags=${hashtagString}` : ''}`;
  
  // Generate Facebook URL
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share This Flyer">
      <div className="space-y-6">
        {/* Share Preview */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm text-gray-600 mb-2">Share this content:</p>
          <div className="bg-white rounded p-3 border border-gray-300">
            <p className="font-semibold text-gray-900">{title}</p>
            <p className="text-sm text-gray-700 mt-2">{description}</p>
            <p className="text-xs text-blue-600 mt-2 break-all">{url}</p>
            {hashtags.length > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                {hashtags.map(tag => `#${tag}`).join(' ')}
              </p>
            )}
          </div>
        </div>

        {/* Copy Button */}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2 text-green-600" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy Share Text
            </>
          )}
        </Button>

        {/* Social Media Buttons */}
        <div className="space-y-2">
          <p className="text-sm text-gray-600 font-medium">Or share directly:</p>
          
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Facebook className="w-4 h-4 mr-2" />
            Share on Facebook
          </a>
          
          <a
            href={twitterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Twitter className="w-4 h-4 mr-2" />
            Share on Twitter
          </a>
        </div>

        {/* Info Note for Localhost */}
        {url.includes('localhost') && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> Facebook can't display rich previews for localhost URLs. 
              When you share, you can paste the copied text above into your Facebook post. 
              This will work normally once the site is deployed to a public URL.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default FlyerShareModal;
