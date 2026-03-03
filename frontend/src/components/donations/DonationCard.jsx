import { DollarSign, Calendar, Building2, User, MessageSquare, Check, X as XIcon, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';

const DonationCard = ({ 
  donation, 
  showClinicInfo = true, 
  showDonorInfo = false,
  onDismiss,
  onRestore,
  isDismissed = false
}) => {
  const navigate = useNavigate();

  const getStatusBadge = (status) => {
    const variants = {
      COMPLETED: 'success',
      PENDING: 'warning',
      FAILED: 'danger'
    };
    return variants[status] || 'gray';
  };

  const getIconColors = (status) => {
    const colors = {
      COMPLETED: { bg: 'bg-green-100', text: 'text-green-600' },
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-600' },
      FAILED: { bg: 'bg-red-100', text: 'text-red-600' }
    };
    return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-600' };
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  const iconColors = getIconColors(donation.status);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Header with Amount and Status */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <div className={`${iconColors.bg} p-2 rounded-full`}>
              <DollarSign className={`w-5 h-5 ${iconColors.text}`} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {formatCurrency(donation.amount)}
              </h3>
              <p className="text-xs text-gray-500">
                {format(new Date(donation.createdAt), 'MMM d, yyyy h:mm a')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusBadge(donation.status)}>
              {donation.status}
            </Badge>
            {/* Dismiss/Restore button (only for vets) */}
            {(onDismiss || onRestore) && (
              <button
                onClick={() => isDismissed ? onRestore?.(donation.id) : onDismiss?.(donation.id)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDismissed
                    ? 'hover:bg-green-50 text-gray-400 hover:text-green-600'
                    : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
                }`}
                title={isDismissed ? 'Restore' : 'Dismiss'}
              >
                {isDismissed ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <XIcon className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Clinic Info (for donor view or vet with multiple clinics) */}
        {showClinicInfo && donation.clinicName && (
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <Building2 className="w-4 h-4 flex-shrink-0" />
            <span className={showDonorInfo ? '' : 'font-medium'}>
              {showDonorInfo ? `To: ${donation.clinicName}` : donation.clinicName}
            </span>
          </div>
        )}

        {/* Donor Info (for vet view) */}
        {showDonorInfo && donation.donorName && (
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <User className="w-4 h-4 flex-shrink-0" />
            <span>From: <span className="font-medium">{donation.donorName}</span></span>
          </div>
        )}

        {/* Payment Method */}
        {donation.paymentMethod && (
          <div className="text-sm text-gray-500 mb-2">
            Payment: {donation.paymentMethod.replace('_', ' ')}
          </div>
        )}

        {/* Message */}
        {donation.message && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-start gap-2">
              <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-gray-600 italic">"{donation.message}"</p>
            </div>
          </div>
        )}

        {/* Transaction ID */}
        {donation.transactionId && (
          <div className="mt-2 text-xs text-gray-400">
            Transaction: {donation.transactionId}
          </div>
        )}
      </div>
    </Card>
  );
};

export default DonationCard;
