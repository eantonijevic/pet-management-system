import { MapPin, Phone, Mail, DollarSign, Calendar, Users } from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Card from '../common/Card';

const ClinicCard = ({ clinic, onView, onDonate, currentUser }) => {
  const availabilityPercentage = clinic.totalSlots > 0 
    ? (clinic.availableSlots / clinic.totalSlots) * 100 
    : 0;

  const getAvailabilityColor = () => {
    if (availabilityPercentage > 50) return 'success';
    if (availabilityPercentage > 20) return 'warning';
    return 'error';
  };

  return (
    <Card hover className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">
            {clinic.name}
          </h3>
          <Badge variant={getAvailabilityColor()}>
            {clinic.availableSlots} Available
          </Badge>
        </div>
        
        {clinic.veterinarianName && (
          <p className="text-sm text-gray-600">
            Registered by: Dr. {clinic.veterinarianName}
          </p>
        )}
      </div>

      {/* Description */}
      {clinic.description && (
        <p className="text-sm text-gray-700 mb-4 line-clamp-2">
          {clinic.description}
        </p>
      )}

      {/* Contact Info */}
      <div className="space-y-2 mb-4 flex-1">
        <div className="flex items-start gap-2 text-sm text-gray-600">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span className="line-clamp-2">{clinic.address}</span>
        </div>
        
        {clinic.phoneNumber && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Phone className="w-4 h-4 flex-shrink-0" />
            <span>{clinic.phoneNumber}</span>
          </div>
        )}
        
        {clinic.email && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Mail className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">{clinic.email}</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-4 border-t">
        <Button
          variant="primary"
          size="sm"
          onClick={() => onView(clinic.id)}
          className={currentUser?.id === clinic.veterinarianId ? "flex-1" : "flex-1"}
        >
          View Details
        </Button>
        {currentUser?.id !== clinic.veterinarianId && (
          <Button
            variant="success"
            size="sm"
            onClick={() => onDonate(clinic)}
            className="flex-1"
          >
            <DollarSign className="w-4 h-4 mr-1" />
            Donate
          </Button>
        )}
      </div>
    </Card>
  );
};

export default ClinicCard;
