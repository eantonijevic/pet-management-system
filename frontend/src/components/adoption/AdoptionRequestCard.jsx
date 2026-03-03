import { Calendar, User, MessageSquare, CheckCircle, XCircle, Clock, X } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';

const AdoptionRequestCard = ({ request, onAccept, onReject, onDismiss, isVeterinarian = false, showActions = false }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'ACCEPTED':
        return 'success';
      case 'REJECTED':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-4 h-4" />;
      case 'ACCEPTED':
        return <CheckCircle className="w-4 h-4" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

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
            {request.flyerTitle}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>
              {showActions 
                ? `Request from: ${request.requesterName}` 
                : request.clinicName 
                  ? `Clinic: ${request.clinicName}`
                  : `Pet owner`
              }
            </span>
          </div>
        </div>
        <Badge 
          variant={getStatusColor(request.status)} 
          className="flex items-center gap-1"
        >
          {getStatusIcon(request.status)}
          {request.status}
        </Badge>
      </div>

      {/* Message */}
      {request.message && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-start gap-2 text-sm">
            <MessageSquare className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" />
            <p className="text-gray-700">{request.message}</p>
          </div>
        </div>
      )}

      {/* Rejection Reason */}
      {request.status === 'REJECTED' && request.rejectionReason && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">
            <strong>Rejection Reason:</strong> {request.rejectionReason}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex justify-between items-center pt-4 border-t">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>Requested on {formatDate(request.createdAt)}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {showActions && request.status === 'PENDING' && (
            <>
              <Button
                variant="primary"
                size="sm"
                onClick={() => onAccept && onAccept(request.id)}
              >
                Accept
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onReject && onReject(request.id)}
              >
                Reject
              </Button>
            </>
          )}
          
          {/* Dismiss button for completed requests */}
          {(request.status === 'ACCEPTED' || request.status === 'REJECTED') && onDismiss && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDismiss(request.id)}
              icon={<X className="w-4 h-4" />}
              title="Dismiss this request"
            >
              Dismiss
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdoptionRequestCard;
