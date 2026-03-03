import { MapPin, Calendar, Phone, Mail, MessageCircle, Eye } from 'lucide-react';
import { format } from 'date-fns';
import Badge from '../common/Badge';
import Button from '../common/Button';
import getDefaultPetImage from '../../utils/defaultPetImages';

const getImageUrl = (path) => {
  if (!path) return null;
  // Handle data URIs, blob URLs, and external URLs
  if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path;
  return `http://localhost:8080${path}`;
};

const FlyerCard = ({ flyer, onView, onContact, currentUserId }) => {
  const getTypeBadge = (type) => {
    const variants = {
      LOST: 'error',
      ADOPTION: 'info'
    };
    return variants[type] || 'default';
  };

  const getStatusBadge = (status) => {
    const variants = {
      ACTIVE: 'success',
      RESOLVED: 'default',
      CLOSED: 'default'
    };
    return variants[status] || 'default';
  };

  const hasImages = flyer.imageUrls && flyer.imageUrls.length > 0;
  const displayImage = hasImages ? getImageUrl(flyer.imageUrls[0]) : getDefaultPetImage(flyer.petType);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Image */}
      <div className="relative h-48 bg-gray-200">
        <img
          src={displayImage}
          alt={flyer.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 flex gap-2">
          <Badge variant={getTypeBadge(flyer.type)}>
            {flyer.type}
          </Badge>
          <Badge variant={getStatusBadge(flyer.status)}>
            {flyer.status}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
          {flyer.title}
        </h3>

        {/* Pet Info */}
        {flyer.petType && (
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <span className="font-medium">{flyer.petType}</span>
            {flyer.breed && <span>• {flyer.breed}</span>}
            {flyer.age && <span>• {flyer.age} years</span>}
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {flyer.description}
        </p>

        {/* Location */}
        <div className="flex items-start gap-2 text-sm text-gray-600 mb-3">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span className="line-clamp-1">{flyer.location}</span>
        </div>

        {/* Last Seen Date (for LOST flyers) */}
        {flyer.type === 'LOST' && flyer.lastSeenDate && (
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
            <Calendar className="w-4 h-4" />
            <span>Last seen: {format(new Date(flyer.lastSeenDate), 'MMM d, yyyy')}</span>
          </div>
        )}

        {/* Contact Info */}
        <div className="space-y-1 mb-4">
          {flyer.contactEmail && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Mail className="w-3 h-3" />
              <span className="truncate">{flyer.contactEmail}</span>
            </div>
          )}
          {flyer.contactPhone && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Phone className="w-3 h-3" />
              <span>{flyer.contactPhone}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onView(flyer.id)}
            className="flex-1"
          >
            <Eye className="w-4 h-4 mr-1" />
            View Details
          </Button>
          {flyer.status === 'ACTIVE' && currentUserId !== flyer.ownerId && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onContact(flyer)}
            >
              <MessageCircle className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Posted Date */}
        <div className="mt-3 text-xs text-gray-400 text-center">
          Posted {format(new Date(flyer.createdAt), 'MMM d, yyyy')}
        </div>
      </div>
    </div>
  );
};

export default FlyerCard;
