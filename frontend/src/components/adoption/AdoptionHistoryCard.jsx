import { Calendar, User, Building2, Stethoscope } from 'lucide-react';

const AdoptionHistoryCard = ({ adoption }) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {adoption.petName}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Stethoscope className="w-4 h-4" />
            <span>{adoption.petType}</span>
          </div>
        </div>
        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
          Adopted
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-3 text-sm">
          <User className="w-4 h-4 text-gray-500" />
          <div>
            <span className="text-gray-600">Adopter:</span>{' '}
            <span className="font-medium text-gray-900">{adoption.adopterName}</span>
          </div>
        </div>

        {adoption.clinicName && (
          <div className="flex items-center gap-3 text-sm">
            <Building2 className="w-4 h-4 text-gray-500" />
            <div>
              <span className="text-gray-600">Clinic:</span>{' '}
              <span className="font-medium text-gray-900">{adoption.clinicName}</span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 text-sm">
          <Calendar className="w-4 h-4 text-gray-500" />
          <div>
            <span className="text-gray-600">Adopted on:</span>{' '}
            <span className="font-medium text-gray-900">{formatDate(adoption.adoptedAt)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {adoption.notes && (
        <div className="pt-4 border-t">
          <p className="text-sm text-gray-700">
            <strong className="text-gray-900">Notes:</strong> {adoption.notes}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdoptionHistoryCard;
